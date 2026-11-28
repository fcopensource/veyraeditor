/**
 * The Claude Code panel's model: what Claude Code's streaming JSON means, as a list of chat items.
 * Pure functions, no React and no Tauri, so the tests can drive it with recorded lines.
 *
 * Message shapes follow Anthropic's Agent SDK (SDKMessage, SDKControlRequest, SDKControlResponse), which drives the
 * same `claude -p --input-format stream-json --output-format stream-json` process this panel starts.
 */

export type Mode = "default" | "acceptEdits" | "plan";
export const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "default", label: "Ask before edits", hint: "Claude asks before it edits a file or runs a command." },
  { id: "acceptEdits", label: "Edit automatically", hint: "Claude edits files without asking; commands still need your OK." },
  { id: "plan", label: "Plan only", hint: "Claude reads and plans, and changes nothing." },
];

export type ToolStatus = "running" | "done" | "error";
export type Item =
  | { kind: "user"; id: string; text: string; context?: string[] }
  | { kind: "text"; id: string; messageId: string; text: string; streaming: boolean }
  | { kind: "tool"; id: string; name: string; input: Record<string, unknown>; status: ToolStatus; output?: string }
  | { kind: "permission"; id: string; requestId: string; toolUseId: string; name: string; input: Record<string, unknown>; reason?: string; suggestions?: unknown[]; decision?: "allowed" | "always" | "denied" }
  | { kind: "result"; id: string; ok: boolean; text: string; turns: number; ms: number; cost?: number }
  | { kind: "notice"; id: string; tone: "info" | "error" | "signin" | "success"; text: string };

export type Chat = {
  items: Item[];
  sessionId: string;
  model: string;
  version: string;
  /** Where the credential came from; "none" means a Claude subscription, where showing dollar costs would mislead. */
  keySource: string;
  busy: boolean;
  /** Text blocks being streamed, by "messageId:index". */
  streams: Record<string, string>;
  /** Files Claude changed in the last turn, so the editor can reload them. */
  changed: string[];
};

export const emptyChat = (): Chat => ({ items: [], sessionId: "", model: "", version: "", keySource: "", busy: false, streams: {}, changed: [] });

let counter = 0;
const nextId = () => `i${Date.now().toString(36)}${(counter++).toString(36)}`;

/* ---------- messages to Claude Code (one JSON line each) ---------- */

/** A prompt typed by the user (shape of the SDK's SDKUserMessage, stamped as human input). */
export function userMessage(text: string): string {
  return JSON.stringify({ type: "user", session_id: "", message: { role: "user", content: [{ type: "text", text }] }, parent_tool_use_id: null, origin: { kind: "human" } });
}

/** The answer to a can_use_tool request. "always" also saves Claude Code's suggested rule, like "Always allow" in the terminal. */
export function permissionAnswer(item: Extract<Item, { kind: "permission" }>, decision: "allowed" | "always" | "denied"): string {
  const response = decision === "denied"
    ? { behavior: "deny", message: "The user denied this in Veyra.", toolUseID: item.toolUseId }
    : { behavior: "allow", updatedInput: item.input, toolUseID: item.toolUseId, ...(decision === "always" && item.suggestions?.length ? { updatedPermissions: item.suggestions } : {}) };
  return JSON.stringify({ type: "control_response", response: { subtype: "success", request_id: item.requestId, response } });
}

let requests = 0;
const control = (request: Record<string, unknown>) => JSON.stringify({ type: "control_request", request_id: `veyra-${Date.now().toString(36)}-${requests++}`, request });
/** Stops the current turn; the conversation stays open. */
export const interruptMessage = () => control({ subtype: "interrupt" });
/** Changes the permission mode while Claude Code is running. */
export const modeMessage = (mode: Mode) => control({ subtype: "set_permission_mode", mode });

/* ---------- reading Claude Code's output ---------- */

type Block = { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown>; tool_use_id?: string; content?: unknown; is_error?: boolean };

const EDIT_TOOLS = new Set(["Edit", "MultiEdit", "Write", "NotebookEdit"]);

/** Plain text from a tool_result's content (a string, or a list of text blocks). */
export function resultText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map(b => (b && typeof b === "object" && (b as Block).type === "text" ? (b as Block).text || "" : "")).join("\n");
  return "";
}

const replace = (items: Item[], id: string, update: (item: Item) => Item) => items.map(item => (item.id === id ? update(item) : item));
const SIGN_IN_ERRORS = new Set(["authentication_failed", "oauth_org_not_allowed", "verification_required", "cloud_credential_error"]);
const looksLikeSignIn = (text: string) => /\/login|not logged in|log ?in|sign ?in|invalid api key|authentication/i.test(text);

/** Applies one line from Claude Code to the chat. Unknown lines are ignored, so newer CLIs keep working. */
export function apply(chat: Chat, line: string): Chat {
  let msg: any;
  try { msg = JSON.parse(line); } catch { return chat; }
  if (!msg || typeof msg !== "object") return chat;

  switch (msg.type) {
    case "system": {
      if (msg.subtype === "init") return { ...chat, sessionId: msg.session_id || chat.sessionId, model: msg.model || chat.model, version: msg.claude_code_version || chat.version, keySource: msg.apiKeySource ?? chat.keySource };
      if (msg.subtype === "api_retry") return { ...chat, items: [...chat.items.filter(i => !(i.kind === "notice" && i.id === "retry")), { kind: "notice", id: "retry", tone: "info", text: "Claude is busy; retrying…" }] };
      return chat;
    }

    case "stream_event": {
      if (msg.parent_tool_use_id) return chat; // a helper agent's stream: its tool calls are shown, not its prose
      const event = msg.event || {};
      if (event.type === "message_start" && event.message?.id) return { ...chat, busy: true, streams: { ...chat.streams, current: event.message.id } };
      const current = chat.streams.current || "";
      if (event.type === "content_block_start" && event.content_block?.type === "text") {
        const key = `${current}:${event.index}`;
        return { ...chat, items: [...chat.items, { kind: "text", id: key, messageId: current, text: event.content_block.text || "", streaming: true }] };
      }
      if (event.type === "content_block_delta" && event.delta?.type === "text_delta") {
        const key = `${current}:${event.index}`;
        if (!chat.items.some(i => i.id === key)) return { ...chat, items: [...chat.items, { kind: "text", id: key, messageId: current, text: event.delta.text || "", streaming: true }] };
        return { ...chat, items: replace(chat.items, key, i => (i.kind === "text" ? { ...i, text: i.text + (event.delta.text || "") } : i)) };
      }
      return chat;
    }

    case "assistant": {
      if (msg.parent_tool_use_id) {
        // A helper agent's tool calls: shown as steps, like Claude Code's terminal does.
        let items = chat.items;
        for (const block of (msg.message?.content || []) as Block[]) if (block.type === "tool_use" && block.id && !items.some(i => i.id === block.id)) items = [...items, { kind: "tool", id: block.id, name: block.name || "Tool", input: block.input || {}, status: "running" }];
        return { ...chat, items };
      }
      const messageId: string = msg.message?.id || "";
      let items = chat.items;
      if (msg.error && SIGN_IN_ERRORS.has(msg.error)) {
        // The CLI's own "Please run /login" text is replaced by a Sign in card.
        if (!items.some(i => i.kind === "notice" && i.tone === "signin")) items = [...items, { kind: "notice", id: nextId(), tone: "signin", text: "Sign in to Claude to start chatting." }];
        return { ...chat, items };
      }
      for (const block of (msg.message?.content || []) as Block[]) {
        if (block.type === "text" && block.text) {
          // The streamed copy of this text becomes final; if nothing was streamed, add it now.
          const streamed = items.find(i => i.kind === "text" && i.messageId === messageId && i.streaming && block.text!.startsWith(i.text.slice(0, 40)));
          items = streamed ? replace(items, streamed.id, i => ({ ...i, text: block.text!, streaming: false } as Item))
            : [...items, { kind: "text", id: nextId(), messageId, text: block.text, streaming: false }];
        } else if (block.type === "tool_use" && block.id) {
          if (!items.some(i => i.id === block.id)) items = [...items, { kind: "tool", id: block.id, name: block.name || "Tool", input: block.input || {}, status: "running" }];
        }
      }
      return { ...chat, busy: true, items };
    }

    case "user": {
      // Tool results come back as a user message.
      let items = chat.items;
      const changed = [...chat.changed];
      const content = msg.message?.content;
      for (const block of (Array.isArray(content) ? content : []) as Block[]) {
        if (block.type !== "tool_result" || !block.tool_use_id) continue;
        const tool = items.find(i => i.id === block.tool_use_id);
        if (tool?.kind === "tool") {
          const path = String(tool.input.file_path || tool.input.notebook_path || "");
          if (!block.is_error && EDIT_TOOLS.has(tool.name) && path && !changed.includes(path)) changed.push(path);
          items = replace(items, tool.id, i => ({ ...i, status: block.is_error ? "error" : "done", output: resultText(block.content) } as Item));
        }
      }
      return { ...chat, items, changed };
    }

    case "control_request": {
      const request = msg.request || {};
      if (request.subtype !== "can_use_tool") return chat;
      return {
        ...chat, items: [...chat.items, {
          kind: "permission", id: `perm-${msg.request_id}`, requestId: msg.request_id, toolUseId: request.tool_use_id || "", name: request.tool_name || "Tool",
          input: request.input || {}, reason: request.decision_reason || request.title || undefined, suggestions: Array.isArray(request.permission_suggestions) ? request.permission_suggestions : undefined,
        }],
      };
    }

    case "result": {
      const items = chat.items.map(i => (i.kind === "text" && i.streaming ? { ...i, streaming: false } : i.kind === "tool" && i.status === "running" ? { ...i, status: "done" as const } : i)).filter(i => !(i.kind === "notice" && i.id === "retry"));
      const ok = msg.subtype === "success" && !msg.is_error;
      const errors: string[] = Array.isArray(msg.errors) ? msg.errors : [];
      const text = ok ? "" : msg.subtype === "error_max_turns" ? "Claude stopped after the maximum number of steps." : msg.subtype === "error_max_budget_usd" ? "Claude stopped at the spending limit." : (msg.result || errors.join("\n") || "Claude Code stopped with an error.");
      const hasSignIn = items.some(i => i.kind === "notice" && i.tone === "signin");
      const signIn = !ok && !hasSignIn && looksLikeSignIn(text);
      return {
        ...chat, busy: false, sessionId: msg.session_id || chat.sessionId, streams: {},
        items: [...items, ...(signIn ? [{ kind: "notice", id: nextId(), tone: "signin", text: "Sign in to Claude to start chatting." } as Item] : []),
          { kind: "result", id: nextId(), ok, text: signIn || (hasSignIn && !ok) ? "" : text, turns: msg.num_turns || 0, ms: msg.duration_ms || 0, cost: typeof msg.total_cost_usd === "number" ? msg.total_cost_usd : undefined }],
      };
    }

    case "veyra_exit": {
      const wasBusy = chat.busy;
      const items = chat.items.map(i => (i.kind === "text" && i.streaming ? { ...i, streaming: false } : i.kind === "tool" && i.status === "running" ? { ...i, status: "error" as const, output: "Stopped." } : i));
      const stderr = String(msg.stderr || "").trim();
      const signIn = looksLikeSignIn(stderr);
      const extra: Item[] = !wasBusy && !stderr ? [] : [{ kind: "notice", id: nextId(), tone: signIn ? "signin" : "error", text: signIn ? "Sign in to Claude to start chatting." : `Claude Code stopped${msg.code != null ? ` (exit code ${msg.code})` : ""}.${stderr ? "\n" + stderr.split("\n").slice(-6).join("\n") : ""}` }];
      return { ...chat, busy: false, streams: {}, items: [...items, ...extra] };
    }

    default:
      return chat;
  }
}

/** Marks a permission card answered. */
export function decide(chat: Chat, id: string, decision: "allowed" | "always" | "denied"): Chat {
  return { ...chat, items: replace(chat.items, id, i => (i.kind === "permission" ? { ...i, decision } : i)) };
}

/** Adds the user's prompt and marks the chat busy. */
export function ask(chat: Chat, text: string, context?: string[]): Chat {
  return { ...chat, busy: true, changed: [], items: [...chat.items, { kind: "user", id: nextId(), text, context }] };
}

/* ---------- presenting tool calls ---------- */

const short = (path: string, root: string) => {
  const p = path.replace(/\\/g, "/"), r = root.replace(/\\/g, "/").replace(/\/$/, "");
  return r && p.toLowerCase().startsWith(r.toLowerCase() + "/") ? p.slice(r.length + 1) : p;
};

/** A one-line summary of a tool call, like "Edited src/app.ts" or "Ran npm test". */
export function describeTool(name: string, input: Record<string, unknown>, root = "", done = true): { verb: string; target: string } {
  const s = (k: string) => (typeof input[k] === "string" ? (input[k] as string) : "");
  const file = short(s("file_path") || s("notebook_path") || s("path"), root);
  switch (name) {
    case "Read": return { verb: done ? "Read" : "Reading", target: file };
    case "Edit": case "MultiEdit": return { verb: done ? "Edited" : "Editing", target: file };
    case "Write": return { verb: done ? "Wrote" : "Writing", target: file };
    case "NotebookEdit": return { verb: done ? "Edited notebook" : "Editing notebook", target: file };
    case "Bash": return { verb: done ? "Ran" : "Running", target: s("command") };
    case "Grep": return { verb: done ? "Searched for" : "Searching for", target: s("pattern") };
    case "Glob": return { verb: done ? "Found files" : "Finding files", target: s("pattern") };
    case "WebFetch": return { verb: done ? "Read" : "Reading", target: s("url") };
    case "WebSearch": return { verb: done ? "Searched the web for" : "Searching the web for", target: s("query") };
    case "TodoWrite": return { verb: "Updated the plan", target: "" };
    case "Task": case "Agent": return { verb: done ? "Ran a helper agent" : "Running a helper agent", target: s("description") };
    default: return { verb: name.replace(/^mcp__([^_]+)__/, "$1: "), target: "" };
  }
}

export type DiffLine = { sign: "+" | "-" | " "; text: string };
/** The change an edit tool makes, as removed and added lines (whole old and new snippets, like a review card). */
export function editLines(name: string, input: Record<string, unknown>, max = 400): { lines: DiffLine[]; added: number; removed: number; truncated: boolean } {
  const pairs: [string, string][] = [];
  if (name === "Edit") pairs.push([String(input.old_string ?? ""), String(input.new_string ?? "")]);
  else if (name === "MultiEdit" && Array.isArray(input.edits)) for (const e of input.edits as Record<string, unknown>[]) pairs.push([String(e.old_string ?? ""), String(e.new_string ?? "")]);
  else if (name === "Write") pairs.push(["", String(input.content ?? "")]);
  else return { lines: [], added: 0, removed: 0, truncated: false };
  const lines: DiffLine[] = [];
  let added = 0, removed = 0;
  for (const [before, after] of pairs) {
    const a = before ? before.split("\n") : [], b = after ? after.split("\n") : [];
    // Keep the lines both sides share at the start and end as context.
    let head = 0; while (head < a.length && head < b.length && a[head] === b[head]) head++;
    let tail = 0; while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
    if (lines.length) lines.push({ sign: " ", text: "⋯" });
    for (const t of a.slice(Math.max(0, head - 2), head)) lines.push({ sign: " ", text: t });
    for (const t of a.slice(head, a.length - tail)) { lines.push({ sign: "-", text: t }); removed++; }
    for (const t of b.slice(head, b.length - tail)) { lines.push({ sign: "+", text: t }); added++; }
    for (const t of b.slice(b.length - tail, Math.min(b.length, b.length - tail + 2))) lines.push({ sign: " ", text: t });
  }
  return { lines: lines.slice(0, max), added, removed, truncated: lines.length > max };
}

/** Todo items from a TodoWrite call. */
export function todos(input: Record<string, unknown>): { text: string; status: string }[] {
  return Array.isArray(input.todos) ? (input.todos as Record<string, unknown>[]).map(t => ({ text: String(t.content ?? t.activeForm ?? ""), status: String(t.status ?? "pending") })) : [];
}

/* ---------- prompts with editor context ---------- */

export type EditorContext = { path: string; language: string; selection?: { text: string; startLine: number; endLine: number }; problems?: { line: number; message: string; severity: string }[] };

/** The label shown on the chip, like "app.ts:12-30". */
export function contextLabel(c: EditorContext): string {
  const name = c.path.split("/").pop() || c.path;
  return c.selection ? `${name}:${c.selection.startLine}${c.selection.endLine !== c.selection.startLine ? "-" + c.selection.endLine : ""}` : name;
}

/** The prompt Claude receives: the user's words, then the file, selection and problems they attached. */
export function promptWithContext(text: string, c?: EditorContext): string {
  if (!c) return text;
  const parts = [text.trim(), ""];
  if (c.selection && c.selection.text.trim()) {
    const fence = c.selection.text.includes("```") ? "````" : "```";
    parts.push(`Selected in ${c.path} (lines ${c.selection.startLine}-${c.selection.endLine}):`, fence + (c.language || ""), c.selection.text, fence);
  } else {
    parts.push(`The file I have open is ${c.path}.`);
  }
  if (c.problems?.length) {
    parts.push("", "Problems the editor reports there:");
    for (const p of c.problems.slice(0, 20)) parts.push(`- line ${p.line} (${p.severity}): ${p.message}`);
  }
  return parts.join("\n").trim();
}

/* ---------- saved conversations ---------- */

export type Saved = { sessionId: string; title: string; updated: number; items: Item[] };
const MAX_SAVED = 20, MAX_ITEMS = 300, MAX_TEXT = 20000;

/** What gets saved for a conversation: finished items only, long texts cut, so storage stays small. */
export function toSaved(chat: Chat, title: string): Saved {
  const items = chat.items.filter(i => i.kind !== "permission" || i.decision).slice(-MAX_ITEMS).map(i => {
    if (i.kind === "text") return { ...i, streaming: false, text: i.text.slice(0, MAX_TEXT) };
    if (i.kind === "tool") return { ...i, status: (i.status === "running" ? "done" : i.status) as ToolStatus, output: i.output?.slice(0, 4000), input: i.name === "Write" ? { ...i.input, content: String(i.input.content ?? "").slice(0, MAX_TEXT) } : i.input };
    return i;
  });
  return { sessionId: chat.sessionId, title: title.slice(0, 80), updated: Date.now(), items };
}

/** Adds or updates a conversation in the saved list, newest first, keeping the last 20. */
export function upsertSaved(list: Saved[], entry: Saved): Saved[] {
  if (!entry.sessionId) return list;
  return [entry, ...list.filter(s => s.sessionId !== entry.sessionId)].slice(0, MAX_SAVED);
}
