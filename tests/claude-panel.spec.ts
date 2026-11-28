// The Claude Code panel in the real interface, with a stand-in for the claude CLI that replays a recorded session.
import { expect, test, type Page } from "@playwright/test";
import { SESSION_ID, init, initialized, notSignedIn, turnEnd, turnStart } from "./claude-fixtures";

const ROOT = "/tmp/studio-project";
const here = (lines: string[]) => lines.map(l => l.split("/work/shop").join(ROOT));

async function setup(page: Page, opts: { installed?: boolean; signedIn?: boolean; script?: Record<string, string[]> } = {}) {
  await page.addInitScript(({ installed, signedIn, script, init: initLines }) => {
    const w = window as any;
    const files: Record<string, string> = { "src/App.tsx": "export const greeting = 'Hello';\nexport const total = (a, b) => a + b;\n", "src/cart.ts": "export const total = (a, b) => a + b;\n" };
    w.claudeCalls = []; w.claudeSent = []; w.signedIn = signedIn; w.terminalRuns = [];
    window.addEventListener("veyra-run-in-terminal", (e: any) => { w.terminalRuns.push(e.detail); if (e.detail.args?.join(" ") === "auth login") setTimeout(() => { w.signedIn = true; }, 300); }); w.callbacks = {}; let seq = 0; let channel: any = null; let index = 0;
    const emit = (lines: string[], gap = 25) => lines.forEach((line, i) => setTimeout(() => { if (channel) w.callbacks[channel.id]?.({ message: line, index: index++ }); }, gap * (i + 1)));
    w.emitClaude = emit;
    w.__TAURI_INTERNALS__ = {
      transformCallback: (cb: any) => { const id = ++seq; w.callbacks[id] = cb; return id; }, unregisterCallback: () => { },
      invoke: async (cmd: string, args: any = {}) => {
        if (cmd === "choose_folder") return "/tmp/studio-project";
        if (cmd === "list_directory") { const p = args.path || ""; return p === "" ? [{ path: "src", name: "src", directory: true }] : p === "src" ? Object.keys(files).map(f => ({ path: f, name: f.split("/").pop(), directory: false })) : []; }
        if (cmd === "project_files") return Object.keys(files);
        if (cmd === "read_file") { if (!(args.path in files)) throw "Not found"; return files[args.path]; }
        if (cmd === "git_status") return "## main\n";
        if (cmd === "claude_code_status") return installed ? { installed: true, version: "2.1.330", path: "C:/Users/me/.local/bin/claude.exe" } : { installed: false, version: "", path: "" };
        if (cmd === "claude_auth_status") return installed ? { installed: true, signedIn: w.signedIn, method: w.signedIn ? "claude.ai" : "none", expires: null } : { installed: false, signedIn: false, method: "", expires: null };
        if (cmd === "claude_chat_start") { w.claudeCalls.push({ cmd, options: args.options }); channel = args.output; index = 0; emit(initLines, 5); return; }
        if (cmd === "claude_chat_stop") { w.claudeCalls.push({ cmd }); channel = null; return; }
        if (cmd === "claude_chat_send") {
          const msg = JSON.parse(args.message); w.claudeSent.push(msg);
          const key = msg.type === "user" ? "user" : msg.type === "control_response" ? "answer:" + msg.response.response.behavior : msg.type === "control_request" ? "control:" + msg.request.subtype : "";
          if (script[key]) emit(script[key]);
          return;
        }
        if (cmd === "plugin:event|listen") return 1;
        return null;
      },
    };
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => { } };
  }, { installed: opts.installed ?? true, signedIn: opts.signedIn ?? true, script: opts.script ?? {}, init: [init, initialized] });
  const errors: string[] = [];
  page.on("pageerror", e => { if (e.message !== "Canceled") errors.push(e.message); });
  await page.goto("/");
  await page.getByRole("button", { name: "Open a project", exact: false }).click();
  await page.locator('.tree-row[title="src"]').click();
  await page.locator('.tree-row[title="src/App.tsx"]').click();
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
  return errors;
}

const panel = (page: Page) => page.getByRole("complementary", { name: "Claude Code" });

test("a whole turn: selection attached, streaming, a permission card, the edit, the result", async ({ page }) => {
  const errors = await setup(page, { script: { user: here(turnStart), "answer:allow": here(turnEnd), "control:set_permission_mode": [] } });
  // Select the second line in the editor, then open Claude from the right-hand strip.
  await page.locator(".monaco-editor textarea").first().focus();
  await page.keyboard.press("ArrowDown"); await page.keyboard.press("Home"); await page.keyboard.press("Shift+End");
  await page.getByRole("button", { name: "Claude Code", exact: true }).click();
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).getByText("How can I help you today?")).toBeVisible();
  await expect(panel(page).locator(".claude-chip")).toContainText("App.tsx:2");

  await panel(page).getByLabel("Message to Claude").fill("Add types to total");
  await panel(page).getByLabel("Message to Claude").press("Enter");
  await expect(panel(page).locator(".claude-user")).toContainText("Add types to total");
  await expect(panel(page).locator(".claude-user small")).toContainText("App.tsx:2");
  const start = await page.evaluate(() => (window as any).claudeCalls.find((c: any) => c.cmd === "claude_chat_start"));
  expect(start.options).toEqual({ mode: "default", model: null, resume: null });
  const prompt = await page.evaluate(() => (window as any).claudeSent[0]);
  expect(prompt.type).toBe("user");
  expect(prompt.message.content[0].text).toContain("Selected in src/App.tsx (lines 2-2):");
  expect(prompt.message.content[0].text).toContain("export const total = (a, b) => a + b;");

  await expect(panel(page).locator(".claude-text").first()).toContainText("Let me look at the cart code.");
  await expect(panel(page).locator(".claude-step").first()).toContainText("Read");
  await expect(panel(page).locator(".claude-step .claude-link").first()).toHaveText("src/cart.ts");
  const card = panel(page).getByRole("group", { name: "Permission request" });
  await expect(card).toContainText("Claude wants to edit src/cart.ts");
  await expect(card.locator(".claude-diff pre .del")).toContainText("export const total = (a, b) => a + b;");
  await expect(card.locator(".claude-diff pre .add")).toContainText("(a: number, b: number): number");
  await expect(panel(page).locator(".claude-diff")).toHaveCount(1); // shown once, in the card, not again in the step
  await expect(panel(page).locator(".claude-status")).toHaveText("Waiting for you");
  await page.screenshot({ path: "test-results/claude-permission.png" });

  await card.getByRole("button", { name: "Allow", exact: true }).click();
  const answer = await page.evaluate(() => (window as any).claudeSent.at(-1));
  expect(answer).toEqual({ type: "control_response", response: { subtype: "success", request_id: "req_edit", response: { behavior: "allow", updatedInput: expect.any(Object), toolUseID: "toolu_edit" } } });
  await expect(card.locator(".claude-decision")).toHaveText("Allowed");
  await expect(panel(page).locator(".claude-text").last().locator("strong")).toHaveText("types");
  await expect(panel(page).locator(".claude-result small")).toContainText("3 steps · 8.4s");
  await expect(panel(page).locator(".claude-result small")).not.toContainText("$"); // a subscription: no dollar figures
  await expect(panel(page).locator(".claude-status")).toHaveText("Ready");
  await page.screenshot({ path: "test-results/claude-done.png" });

  // Clicking a file in a step opens it in the editor.
  await panel(page).locator(".claude-step .claude-link").first().click();
  await expect(page.locator('.tab[title*="cart.ts"], .tab:has-text("cart.ts")').first()).toBeVisible();

  // Changing the mode while Claude Code runs tells it at once.
  await panel(page).getByLabel("When Claude asks first").selectOption("acceptEdits");
  expect(await page.evaluate(() => (window as any).claudeSent.at(-1).request)).toEqual({ subtype: "set_permission_mode", mode: "acceptEdits" });
  expect(errors).toEqual([]);
});

test("history: a new conversation, then continuing the old one with --resume", async ({ page }) => {
  await setup(page, { script: { user: here([...turnStart.slice(0, 5), turnEnd[turnEnd.length - 1]]) } });
  await page.getByRole("button", { name: "Claude Code", exact: true }).click();
  await panel(page).getByLabel("Message to Claude").fill("Explain the cart");
  await panel(page).getByLabel("Message to Claude").press("Enter");
  await expect(panel(page).locator(".claude-result")).toBeVisible();

  await panel(page).getByRole("button", { name: "New conversation" }).click();
  await expect(panel(page).getByText("How can I help you today?")).toBeVisible();
  await panel(page).getByRole("button", { name: "Earlier conversations" }).click();
  const entry = panel(page).getByRole("listitem").filter({ hasText: "Explain the cart" });
  await expect(entry).toBeVisible();
  await entry.getByRole("button").first().click();
  await expect(panel(page).locator(".claude-user")).toContainText("Explain the cart");

  await panel(page).getByLabel("Message to Claude").fill("And now add tests");
  await panel(page).getByLabel("Message to Claude").press("Enter");
  const starts = await page.evaluate(() => (window as any).claudeCalls.filter((c: any) => c.cmd === "claude_chat_start"));
  expect(starts.at(-1).options.resume).toBe(SESSION_ID);

  // Saved per folder, so it survives a reload.
  await page.reload();
  await page.getByRole("button", { name: "Open a project", exact: false }).click();
  await page.getByRole("button", { name: "Claude Code", exact: true }).click();
  await panel(page).getByRole("button", { name: "Earlier conversations" }).click();
  await expect(panel(page).getByRole("listitem").filter({ hasText: "Explain the cart" })).toBeVisible();
});

test("Stop sends an interrupt; Esc does too", async ({ page }) => {
  await setup(page, { script: { user: here(turnStart.slice(0, 3)), "control:interrupt": [JSON.stringify({ type: "result", subtype: "error_during_execution", is_error: true, duration_ms: 900, duration_api_ms: 0, num_turns: 1, result: "", errors: ["Interrupted"], session_id: SESSION_ID, total_cost_usd: 0, usage: {}, permission_denials: [], stop_reason: null, uuid: "x" })] } });
  await page.getByRole("button", { name: "Claude Code", exact: true }).click();
  await panel(page).getByLabel("Message to Claude").fill("Refactor everything");
  await panel(page).getByLabel("Message to Claude").press("Enter");
  await expect(panel(page).getByRole("button", { name: "Stop" })).toBeVisible();
  await panel(page).getByRole("button", { name: "Stop" }).click();
  expect(await page.evaluate(() => (window as any).claudeSent.at(-1).request)).toEqual({ subtype: "interrupt" });
  await expect(panel(page).getByRole("button", { name: "Send" })).toBeVisible();
  // Esc in the chat box stops a turn too.
  await panel(page).getByLabel("Message to Claude").fill("Try again");
  await panel(page).getByLabel("Message to Claude").press("Enter");
  await expect(panel(page).getByRole("button", { name: "Stop" })).toBeVisible();
  const before = await page.evaluate(() => (window as any).claudeSent.length);
  await panel(page).getByLabel("Message to Claude").press("Escape");
  expect(await page.evaluate(n => (window as any).claudeSent.slice(n).map((m: any) => m.request?.subtype), before)).toEqual(["interrupt"]);
  await expect(panel(page).getByRole("button", { name: "Send" })).toBeVisible();
});

test("not signed in: a Sign in card instead of an error", async ({ page }) => {
  await setup(page, { script: { user: notSignedIn } });
  await page.getByRole("button", { name: "Claude Code", exact: true }).click();
  await panel(page).getByLabel("Message to Claude").fill("hello");
  await panel(page).getByLabel("Message to Claude").press("Enter");
  await expect(panel(page).locator(".claude-signin")).toContainText("Sign in to Claude");
  await expect(panel(page).locator(".claude-signin").getByRole("button", { name: "Sign in" })).toBeVisible();
  await expect(panel(page).getByText("Please run /login")).toHaveCount(0);
});

test("not installed: an install card, and no chat box to type into", async ({ page }) => {
  await setup(page, { installed: false });
  await page.keyboard.press("Control+Alt+c");
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).getByText("Install Claude Code")).toBeVisible();
  await expect(panel(page).getByRole("button", { name: "Install with Anthropic's installer" })).toBeVisible();
  await expect(panel(page).getByLabel("Message to Claude")).toBeDisabled();
  await page.screenshot({ path: "test-results/claude-install.png" });
  // The shortcut hides it again.
  await page.keyboard.press("Control+Alt+c");
  await expect(panel(page)).toBeHidden();
});

test("Ask Claude About This from the editor puts the selection in the chat box", async ({ page }) => {
  await setup(page);
  await page.locator(".monaco-editor textarea").first().focus();
  await page.keyboard.press("Meta+a");
  await page.keyboard.press("Meta+Alt+k");
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).locator(".claude-chip")).toContainText("App.tsx:1-3");
  await expect(panel(page).getByLabel("Message to Claude")).toBeFocused();
  expect(await page.evaluate(() => (window as any).claudeCalls.filter((c: any) => c.cmd === "claude_chat_start").length)).toBe(0); // nothing starts until you send
});

test("one-click sign-in: Claude Code's browser sign-in, then the panel unlocks by itself", async ({ page }) => {
  await setup(page, { signedIn: false });
  await page.getByRole("button", { name: "Claude Code", exact: true }).click();
  const button = panel(page).getByRole("button", { name: "Sign in with Claude" });
  await expect(button).toBeVisible();
  await expect(panel(page).getByLabel("Message to Claude")).toBeDisabled();
  await page.screenshot({ path: "test-results/claude-signin.png" });
  await button.click();
  const run = await page.evaluate(() => (window as any).terminalRuns.at(-1));
  expect(run).toEqual({ name: "Sign in to Claude", program: "C:/Users/me/.local/bin/claude.exe", args: ["auth", "login"] });
  await expect(panel(page).getByText("Waiting for your browser")).toBeVisible();
  // Veyra checks claude auth status every 2 seconds and unlocks when it says signed in.
  await expect(panel(page).getByText("How can I help you today?")).toBeVisible({ timeout: 8000 });
  await expect(panel(page).getByLabel("Message to Claude")).toBeEnabled();
  await expect(panel(page).locator(".claude-foot")).toContainText("Signed in with your Claude account");
  await panel(page).locator(".claude-foot").getByRole("button", { name: "Sign out" }).click();
  expect(await page.evaluate(() => (window as any).terminalRuns.at(-1).args)).toEqual(["auth", "logout"]);
});
