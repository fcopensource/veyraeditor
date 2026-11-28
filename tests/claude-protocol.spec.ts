// The Claude Code panel's model, driven with recorded Claude Code output. No browser needed.
import { expect, test } from "@playwright/test";
import { apply, ask, contextLabel, decide, describeTool, editLines, emptyChat, interruptMessage, modeMessage, permissionAnswer, promptWithContext, toSaved, todos, upsertSaved, userMessage, type Chat, type Item } from "../src/claude/protocol";
import { ROOT, SESSION_ID, init, initialized, notSignedIn, turnEnd, turnStart } from "./claude-fixtures";

const run = (chat: Chat, lines: string[]) => lines.reduce(apply, chat);
const kinds = (chat: Chat) => chat.items.map(i => i.kind);

test("init records the session, model and how the user signed in", () => {
  const chat = run(emptyChat(), [init, initialized]);
  expect(chat.sessionId).toBe(SESSION_ID);
  expect(chat.model).toBe("claude-opus-5-5");
  expect(chat.version).toBe("2.1.330");
  expect(chat.keySource).toBe("none");
  expect(chat.items).toEqual([]);
});

test("a turn: streamed text, a read, an edit that needs permission, then the result", () => {
  let chat = ask(run(emptyChat(), [init]), "Add types to total");
  chat = run(chat, turnStart.slice(0, 4));
  const streaming = chat.items.find(i => i.kind === "text") as Extract<Item, { kind: "text" }>;
  expect(streaming.text).toBe("Let me look at the cart code.");
  expect(streaming.streaming).toBe(true);

  chat = run(chat, turnStart.slice(4));
  expect(kinds(chat)).toEqual(["user", "text", "tool", "tool", "permission"]);
  const text = chat.items[1] as Extract<Item, { kind: "text" }>;
  expect(text.streaming).toBe(false);
  expect(chat.items.filter(i => i.kind === "text")).toHaveLength(1); // the final copy replaced the streamed one
  expect((chat.items[2] as Extract<Item, { kind: "tool" }>).status).toBe("done");
  expect((chat.items[3] as Extract<Item, { kind: "tool" }>).status).toBe("running");
  const permission = chat.items[4] as Extract<Item, { kind: "permission" }>;
  expect(permission).toMatchObject({ requestId: "req_edit", toolUseId: "toolu_edit", name: "Edit", reason: "Edits need your approval" });
  expect(chat.busy).toBe(true);

  chat = decide(chat, permission.id, "allowed");
  chat = run(chat, turnEnd);
  expect(chat.busy).toBe(false);
  expect(kinds(chat)).toEqual(["user", "text", "tool", "tool", "permission", "text", "result"]);
  expect((chat.items[3] as Extract<Item, { kind: "tool" }>).status).toBe("done");
  expect((chat.items[4] as Extract<Item, { kind: "permission" }>).decision).toBe("allowed");
  expect(chat.items[6]).toMatchObject({ kind: "result", ok: true, turns: 3, ms: 8400, cost: 0.0123 });
  expect(chat.changed).toEqual([`${ROOT}/src/cart.ts`]);
});

test("messages to Claude Code have the Agent SDK's shapes", () => {
  expect(JSON.parse(userMessage("hi"))).toEqual({ type: "user", session_id: "", message: { role: "user", content: [{ type: "text", text: "hi" }] }, parent_tool_use_id: null, origin: { kind: "human" } });
  let chat = run(ask(run(emptyChat(), [init]), "x"), turnStart);
  const permission = chat.items.find(i => i.kind === "permission") as Extract<Item, { kind: "permission" }>;
  expect(JSON.parse(permissionAnswer(permission, "allowed"))).toEqual({ type: "control_response", response: { subtype: "success", request_id: "req_edit", response: { behavior: "allow", updatedInput: permission.input, toolUseID: "toolu_edit" } } });
  expect(JSON.parse(permissionAnswer(permission, "always")).response.response.updatedPermissions).toEqual([{ type: "setMode", mode: "acceptEdits", destination: "session" }]);
  expect(JSON.parse(permissionAnswer(permission, "denied")).response.response).toEqual({ behavior: "deny", message: "The user denied this in Veyra.", toolUseID: "toolu_edit" });
  const stop = JSON.parse(interruptMessage());
  expect(stop).toMatchObject({ type: "control_request", request: { subtype: "interrupt" } });
  expect(JSON.parse(modeMessage("plan")).request).toEqual({ subtype: "set_permission_mode", mode: "plan" });
  expect(JSON.parse(interruptMessage()).request_id).not.toBe(stop.request_id);
  for (const m of [userMessage("a\nb"), interruptMessage()]) expect(m.includes("\n")).toBe(false); // one line each
});

test("not signed in becomes a Sign in card, not an error wall", () => {
  const chat = run(ask(run(emptyChat(), [init]), "hello"), notSignedIn);
  const signIn = chat.items.filter(i => i.kind === "notice" && i.tone === "signin");
  expect(signIn).toHaveLength(1);
  expect(chat.items.some(i => i.kind === "text")).toBe(false); // "Please run /login" isn't repeated as a reply
  const result = chat.items.at(-1) as Extract<Item, { kind: "result" }>;
  expect(result.ok).toBe(false);
  expect(result.text).toBe("");
});

test("Claude Code stopping mid-turn ends running tools and explains", () => {
  let chat = run(ask(run(emptyChat(), [init]), "x"), turnStart.slice(0, 8));
  chat = apply(chat, JSON.stringify({ type: "veyra_exit", code: 1, stderr: "Error: something broke\n" }));
  expect(chat.busy).toBe(false);
  expect(chat.items.find(i => i.kind === "tool" && i.id === "toolu_edit")).toMatchObject({ status: "error" });
  expect(chat.items.at(-1)).toMatchObject({ kind: "notice", tone: "error" });
  expect((chat.items.at(-1) as Extract<Item, { kind: "notice" }>).text).toContain("exit code 1");
  // A clean exit when idle (the user closed the chat) adds nothing.
  expect(apply(emptyChat(), JSON.stringify({ type: "veyra_exit", code: 0, stderr: "" })).items).toEqual([]);
});

test("unknown and broken lines are ignored", () => {
  const chat = run(emptyChat(), [init, "not json", "42", JSON.stringify({ type: "rate_limit_event" }), JSON.stringify({ type: "system", subtype: "hook_started" })]);
  expect(chat.items).toEqual([]);
});

test("a retry notice shows while Claude is overloaded, and goes when the turn ends", () => {
  let chat = run(ask(emptyChat(), "x"), [JSON.stringify({ type: "system", subtype: "api_retry", attempt: 1 })]);
  expect(chat.items.some(i => i.id === "retry")).toBe(true);
  chat = run(chat, [turnEnd[turnEnd.length - 1]]);
  expect(chat.items.some(i => i.id === "retry")).toBe(false);
});

test("a helper agent's steps are shown, its prose is not", () => {
  const sub = JSON.stringify({ type: "assistant", parent_tool_use_id: "toolu_task", message: { id: "m", content: [{ type: "text", text: "inner thoughts" }, { type: "tool_use", id: "toolu_sub", name: "Grep", input: { pattern: "TODO" } }] }, session_id: SESSION_ID, uuid: "s" });
  const chat = apply(emptyChat(), sub);
  expect(kinds(chat)).toEqual(["tool"]);
});

test("tool summaries", () => {
  expect(describeTool("Edit", { file_path: `${ROOT}/src/cart.ts` }, ROOT)).toEqual({ verb: "Edited", target: "src/cart.ts" });
  expect(describeTool("Bash", { command: "npm test" }, ROOT, false)).toEqual({ verb: "Running", target: "npm test" });
  expect(describeTool("Read", { file_path: "C:\\work\\shop\\a.ts" }, "C:\\work\\shop")).toEqual({ verb: "Read", target: "a.ts" });
  expect(describeTool("mcp__github__create_issue", {}).verb).toBe("github: create_issue");
});

test("edit diffs: only changed lines, with a little context", () => {
  const d = editLines("Edit", { old_string: "a\nb\nc\nd", new_string: "a\nb\nC\nd" });
  expect(d.lines).toEqual([{ sign: " ", text: "a" }, { sign: " ", text: "b" }, { sign: "-", text: "c" }, { sign: "+", text: "C" }, { sign: " ", text: "d" }]);
  expect([d.added, d.removed]).toEqual([1, 1]);
  const w = editLines("Write", { content: "x\ny" });
  expect([w.added, w.removed]).toEqual([2, 0]);
  const m = editLines("MultiEdit", { edits: [{ old_string: "1", new_string: "2" }, { old_string: "3", new_string: "4" }] });
  expect(m.lines.map(l => l.sign + l.text)).toEqual(["-1", "+2", " ⋯", "-3", "+4"]);
  expect(editLines("Bash", { command: "ls" }).lines).toEqual([]);
  expect(editLines("Write", { content: Array(1000).fill("x").join("\n") }, 50).truncated).toBe(true);
});

test("todos from TodoWrite", () => {
  expect(todos({ todos: [{ content: "Write tests", status: "completed", activeForm: "Writing tests" }, { content: "Ship", status: "in_progress" }] })).toEqual([{ text: "Write tests", status: "completed" }, { text: "Ship", status: "in_progress" }]);
  expect(todos({})).toEqual([]);
});

test("prompts carry the selection and the editor's problems", () => {
  const c = { path: "src/cart.ts", language: "typescript", selection: { text: "const a = 1", startLine: 3, endLine: 3 }, problems: [{ line: 3, message: "a is unused", severity: "warning" }] };
  expect(contextLabel(c)).toBe("cart.ts:3");
  expect(contextLabel({ ...c, selection: { ...c.selection, endLine: 9 } })).toBe("cart.ts:3-9");
  const p = promptWithContext("Fix this", c);
  expect(p).toContain("Fix this");
  expect(p).toContain("Selected in src/cart.ts (lines 3-3):\n```typescript\nconst a = 1\n```");
  expect(p).toContain("- line 3 (warning): a is unused");
  expect(promptWithContext("Hi")).toBe("Hi");
  expect(promptWithContext("x", { ...c, selection: { text: "```js\n1\n```", startLine: 1, endLine: 3 } })).toContain("````typescript");
});

test("saved conversations: newest first, at most 20, unanswered prompts dropped", () => {
  let chat = run(ask(run(emptyChat(), [init]), "Add types"), turnStart);
  const saved = toSaved(chat, "Add types");
  expect(saved.sessionId).toBe(SESSION_ID);
  expect(saved.items.some(i => i.kind === "permission")).toBe(false);
  let list = upsertSaved([], saved);
  list = upsertSaved(list, { ...saved, title: "renamed" });
  expect(list).toHaveLength(1);
  expect(list[0].title).toBe("renamed");
  for (let n = 0; n < 25; n++) list = upsertSaved(list, { ...saved, sessionId: "s" + n });
  expect(list).toHaveLength(20);
  expect(list[0].sessionId).toBe("s24");
  expect(upsertSaved(list, { ...saved, sessionId: "" })).toBe(list);
});
