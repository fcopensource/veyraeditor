import { test, expect, type Browser, type Page } from "@playwright/test";
import { createRoom, hostAction, joinRoom, roomService, TrackSource, type ConnectUser, type HostAction } from "../website/lib/connect";

/**
 * Veyra Connect end to end: three people in a real LiveKit room (a local `livekit-server --dev`), with Chromium's
 * fake camera, microphone and screen. The website's room logic (website/lib/connect.ts) runs here in Node, standing
 * in for veyraeditor.com; the desktop app's commands are mocked as in the other specs.
 *
 * Needs a LiveKit dev server: LIVEKIT_URL (default ws://127.0.0.1:7880), key "devkey", secret "secret".
 */
process.env.LIVEKIT_URL ||= "ws://127.0.0.1:7880";
process.env.LIVEKIT_API_KEY ||= "devkey";
process.env.LIVEKIT_API_SECRET ||= "secret";

test.use({ launchOptions: { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required", "--auto-select-desktop-capture-source=Entire screen", "--enable-usermedia-screen-capturing"] } });
test.setTimeout(240_000);

const users: Record<string, ConnectUser> = {
  host: { id: 101, name: "Asha Host", email: "asha@example.com" },
  guest: { id: 202, name: "Ben Guest", email: "ben@example.com" },
  late: { id: 303, name: "Chen Late", email: "chen@example.com" },
};

async function person(browser: Browser, who: keyof typeof users): Promise<Page> {
  const context = await browser.newContext({ permissions: ["camera", "microphone", "clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  const user = users[who];
  page.on("pageerror", error => { if (error.message !== "Canceled") console.log(`[${who}] page error:`, error.message); });
  await page.exposeFunction("connectApi", async (cmd: string, args: Record<string, unknown>) => {
    try {
      if (cmd === "connect_create") return { ok: await createRoom(user, args.title) };
      if (cmd === "connect_join") return { ok: await joinRoom(user, String(args.code)) };
      if (cmd === "connect_host") return { ok: { settings: await hostAction(user, String(args.code), { action: args.action as HostAction["action"], identity: (args.identity as string) || undefined }) } };
      return { error: "unknown" };
    } catch (error) { return { error: (error as Error).message }; }
  });
  await page.addInitScript(({ name, email }) => {
    const files: Record<string, string> = { "src/App.tsx": 'export const greeting = "Hello Veyra";\n', "README.md": "# Demo\n" };
    const recordings: Record<number, number> = {}; let next = 0;
    Object.assign(window, { testFiles: files, testRecordings: recordings, testSaved: [] as string[], __TAURI_INTERNALS__: {
      transformCallback: () => 1, unregisterCallback: () => {},
      invoke: async (cmd: string, args: Record<string, any> = {}) => {
        if (cmd.startsWith("connect_") && ["connect_create", "connect_join", "connect_host"].includes(cmd)) {
          const result = await (window as any).connectApi(cmd, args);
          if (result.error) throw result.error;
          return result.ok;
        }
        if (cmd === "veyra_account") return { name, email };
        if (cmd === "connect_record_start") { next++; recordings[next] = 0; return { id: next, path: `/Videos/Veyra Connect/${args.name}.${args.extension}` }; }
        if (cmd === "connect_record_append") { recordings[args.id] += atob(args.data).length; return; }
        if (cmd === "connect_record_finish") { (window as any).testSaved.push("recording:" + recordings[args.id]); return `/Videos/Veyra Connect/rec-${args.id}.webm`; }
        if (cmd === "connect_save_image") { (window as any).testSaved.push("image:" + args.data.length); return "/Videos/Veyra Connect/shot.png"; }
        if (cmd === "connect_reveal") return;
        if (cmd === "choose_folder") return "/tmp/connect-project";
        if (cmd === "list_directory") return (args.path || "") === "" ? [{ path: "src", name: "src", directory: true }, { path: "README.md", name: "README.md", directory: false }] : [{ path: "src/App.tsx", name: "App.tsx", directory: false }];
        if (cmd === "project_files") return Object.keys(files);
        if (cmd === "read_file") return files[args.path];
        if (cmd === "save_file") { files[args.path] = args.content; return; }
        if (cmd === "git_status") return "## main\n";
        if (cmd === "plugin:event|listen") return 1;
        return null;
      },
    }, __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} } });
  }, { name: user.name, email: user.email });
  await page.goto("/");
  return page;
}

async function openConnect(page: Page) {
  await page.getByRole("button", { name: "Veyra Connect", exact: true }).click();
  await expect(page.locator(".cx-panel")).toBeVisible();
}
async function joinWithCode(page: Page, code: string) {
  await openConnect(page);
  await page.getByLabel("Room code or invite link").fill(`https://veyraeditor.com/connect/${code}`);
  await page.getByRole("button", { name: "Join", exact: true }).click();
  await page.getByRole("button", { name: "Join now" }).click();
}
const panel = (page: Page) => page.locator(".cx-panel");

test("Veyra Connect: rooms, video, chat, live code, host controls, screen share and recording", async ({ browser }) => {
  // Rooms left open by an earlier run would count against the host's limit of three.
  const service = roomService();
  for (const room of await service.listRooms()) await service.deleteRoom(room.name);
  // The host opens a project and a file, then starts a room.
  const host = await person(browser, "host");
  await host.getByRole("button", { name: "Open a project", exact: false }).click();
  await host.locator('.tree-row[title="src"]').click();
  await host.locator('.tree-row[title="src/App.tsx"]').click();
  await expect(host.locator(".monaco-editor").first()).toBeVisible();
  await openConnect(host);
  await host.getByPlaceholder(/Room name/).fill("Team Falcon");
  await host.getByRole("button", { name: "Start room" }).click();
  await expect(host.locator(".cx-preview video")).toBeVisible();
  await host.getByRole("button", { name: "Start room" }).click();
  await expect(panel(host).locator(".cx-head b")).toHaveText("Team Falcon");
  const code = (await host.locator(".cx-code code").textContent())!;
  expect(code).toMatch(/^[a-z]{3}-[a-z]{4}-[a-z]{3}$/);
  await expect(host.locator(".cx-system").first()).toContainText(`Invite people with the code ${code}`);

  // A guest joins with the invite link.
  const guest = await person(browser, "guest");
  await joinWithCode(guest, code);
  await expect(panel(guest).locator(".cx-head b")).toHaveText("Team Falcon");
  await expect(host.locator(".cx-system", { hasText: "Ben Guest joined" })).toBeVisible();
  // Both see two people, with the other's camera playing.
  for (const [page, other] of [[host, "Ben Guest"], [guest, "Asha Host"]] as const) {
    await expect(page.locator(".cx-tile")).toHaveCount(2);
    const tile = page.locator(".cx-tile", { hasText: other });
    await expect(tile.locator("video")).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => tile.locator("video").evaluate(v => (v as HTMLVideoElement).videoWidth), { timeout: 20_000 }).toBeGreaterThan(0);
  }
  await expect(guest.locator(".cx-tile", { hasText: "Asha Host" }).locator(".cx-crown")).toBeVisible();

  // Chat both ways, with Markdown and highlighted code.
  await guest.getByLabel("Chat message").fill("hello **team**");
  await guest.getByLabel("Chat message").press("Enter");
  await expect(host.locator(".cx-message", { hasText: "hello team" }).locator("strong")).toHaveText("team");
  await host.getByLabel("Chat message").fill("```ts\nconst answer: number = 42;\n```");
  await host.getByRole("button", { name: "Send message" }).click();
  await expect(guest.locator(".cx-message pre code")).toContainText("const answer");
  await expect(guest.locator(".cx-message pre code span").first()).toBeVisible();
  // The host was in the room before the guest joined: their messages still carry their name, not a room identity.
  await expect(guest.locator(".cx-meta b", { hasText: "Asha Host" })).toBeVisible();
  await expect(guest.locator(".cx-meta b", { hasText: /^u\d+-/ })).toHaveCount(0);

  // Live code: the host shares the open file; the guest follows it, read-only.
  await host.getByRole("tab", { name: /Live code/ }).click();
  await host.getByRole("button", { name: "Share the open file" }).click();
  await expect(host.locator(".cx-live-title")).toContainText("You're sharing src/App.tsx");
  await guest.getByRole("tab", { name: /Live code/ }).click();
  await expect(guest.locator(".cx-live-title")).toContainText("Asha Host is sharing src/App.tsx");
  await expect(guest.locator(".cx-live-editor .view-lines")).toContainText("Hello Veyra");
  await host.locator(".monaco-editor").first().locator(".view-line", { hasText: "Hello Veyra" }).click();
  await host.keyboard.press("End");
  await host.keyboard.type("\n// typed by the host");
  await expect(guest.locator(".cx-live-editor .view-lines")).toContainText("typed by the host");
  await expect(guest.locator(".cx-live-note")).toContainText("View only");
  // The host lets everyone edit: the guest's typing lands in the host's file.
  await host.locator(".cx-live-note").getByRole("checkbox").click();
  await expect(host.locator(".cx-live-note").getByRole("checkbox")).toBeChecked();
  await expect(guest.locator(".cx-live-note")).toContainText("You can type here");
  await guest.locator(".cx-live-editor .view-line", { hasText: "typed by the host" }).click();
  await guest.keyboard.press("End");
  await guest.keyboard.type(" and the guest");
  await expect(host.locator(".monaco-editor").first().locator(".view-lines")).toContainText("typed by the host and the guest");
  await expect(host.locator(`.yRemoteSelectionHead`)).toHaveCount(1);

  // Raise a hand.
  await guest.getByRole("button", { name: "Raise hand" }).click();
  await expect(host.locator(".cx-tile", { hasText: "Ben Guest" }).locator(".cx-hand")).toBeVisible();
  // A message while the host is on another tab shows as unread.
  await guest.getByRole("tab", { name: /Chat/ }).click();
  await guest.getByLabel("Chat message").fill("question about line 2");
  await guest.getByLabel("Chat message").press("Enter");
  await expect(host.getByRole("tab", { name: /Chat/ }).locator("i")).toHaveText("1");
  await host.getByRole("tab", { name: /Chat/ }).click();
  await expect(host.locator(".cx-system", { hasText: "Ben Guest raised their hand" })).toBeVisible();

  // The host locks the room: a third person can't get in. Unlocked, they can, and they see the chat so far.
  await host.getByRole("tab", { name: /People/ }).click();
  await host.getByRole("button", { name: "Lock room" }).click();
  await expect(guest.locator(".cx-system", { hasText: "locked the room" })).toBeVisible();
  const late = await person(browser, "late");
  await joinWithCode(late, code);
  await expect(late.locator(".cx-error")).toContainText("The host has locked this room");
  await host.getByRole("button", { name: "Unlock room" }).click();
  await late.getByRole("button", { name: "Join now" }).click();
  await expect(panel(late).locator(".cx-head b")).toHaveText("Team Falcon");
  await expect(late.locator(".cx-message", { hasText: "hello team" })).toBeVisible();
  await late.getByRole("tab", { name: /Live code/ }).click();
  await expect(late.locator(".cx-live-editor .view-lines")).toContainText("and the guest");

  // The host mutes the guest.
  await expect(guest.getByRole("button", { name: "Mute", exact: true })).toBeVisible();
  await host.getByRole("button", { name: "Mute Ben Guest" }).first().click();
  await expect(guest.getByRole("button", { name: "Unmute", exact: true })).toBeVisible({ timeout: 15_000 });

  // Screen sharing: the guest sees the host's screen, and can save a screenshot of it.
  await host.getByRole("button", { name: "Share screen" }).click();
  const screen = guest.locator(".cx-screen video");
  await expect(screen).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => screen.evaluate(v => (v as HTMLVideoElement).videoWidth), { timeout: 20_000 }).toBeGreaterThan(0);
  // Video only: the computer's sound would carry everyone's voices back into the room as an echo.
  const published = (await service.listParticipants(code)).flatMap(p => p.tracks.map(t => t.source));
  expect(published).toContain(TrackSource.SCREEN_SHARE);
  expect(published).not.toContain(TrackSource.SCREEN_SHARE_AUDIO);
  await guest.locator(".cx-screen").hover();
  await guest.getByRole("button", { name: /Screenshot of Asha Host's screen/ }).click();
  await expect(guest.locator(".cx-saved")).toContainText("Screenshot saved");
  expect(await guest.evaluate(() => (window as any).testSaved[0])).toMatch(/^image:\d{3,}/);
  await host.screenshot({ path: "test-results/connect-host.png" });
  await guest.screenshot({ path: "test-results/connect-guest.png" });
  await host.getByRole("button", { name: "Stop sharing screen" }).click();
  await expect(screen).toHaveCount(0, { timeout: 15_000 });

  // Recording: everyone is told, and the video is written in chunks.
  await host.getByRole("button", { name: "Record", exact: true }).click();
  await expect(guest.locator(".cx-rec-note")).toContainText("Asha Host is recording");
  await host.waitForTimeout(7000);
  await host.getByRole("button", { name: "Stop recording" }).click();
  await expect(host.locator(".cx-saved")).toContainText("Recording saved");
  const saved = await host.evaluate(() => (window as any).testSaved as string[]);
  expect(Number(saved.find(s => s.startsWith("recording:"))!.split(":")[1])).toBeGreaterThan(10_000);
  await expect(guest.locator(".cx-rec-note")).toHaveCount(0);

  // The host removes the guest, then ends the room for everyone.
  host.once("dialog", dialog => void dialog.accept());
  await host.getByRole("button", { name: "Remove Ben Guest" }).click();
  await expect(guest.locator(".cx-error")).toContainText("The host removed you from the room.");
  await expect(host.locator(".cx-person", { hasText: "Ben Guest" })).toHaveCount(0);
  await expect(host.locator(".cx-tile")).toHaveCount(2);
  host.once("dialog", dialog => void dialog.accept());
  await host.getByRole("button", { name: "End for everyone" }).click();
  await expect(late.locator(".cx-error")).toContainText("The host ended the room.");
  await expect(host.getByRole("button", { name: "Start room" })).toBeVisible();
});

test("Veyra Connect asks you to sign in, and rejects bad room codes", async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(window, { __TAURI_INTERNALS__: { transformCallback: () => 1, unregisterCallback: () => {},
      invoke: async (cmd: string, args: Record<string, any> = {}) => {
        if (cmd === "veyra_account") return (window as any).signedIn ? { name: "Dee", email: "dee@example.com" } : null;
        if (cmd === "veyra_sign_in") { if (args.password !== "right") throw "That email and password do not match."; (window as any).signedIn = true; return { name: "Dee", email: args.email }; }
        if (cmd === "plugin:event|listen") return 1;
        return null;
      } }, __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} } });
  });
  await page.goto("/");
  await openConnect(page);
  await expect(page.getByRole("heading", { name: "Code together, live" })).toBeVisible();
  await page.getByLabel("Email").fill("dee@example.com");
  await page.getByLabel("Password").fill("wrong");
  await page.getByRole("button", { name: "Sign in" }).last().click();
  await expect(page.locator(".cx-error")).toContainText("do not match");
  await page.getByLabel("Password").fill("right");
  await page.getByRole("button", { name: "Sign in" }).last().click();
  await expect(page.getByRole("heading", { name: "Start a room" })).toBeVisible();
  await expect(page.locator(".account-button")).toContainText("Dee");
  await page.getByLabel("Room code or invite link").fill("not-a-code");
  await page.getByRole("button", { name: "Join", exact: true }).click();
  await expect(page.locator(".cx-error")).toContainText("Enter a room code like abc-defg-hjk");
  await page.screenshot({ path: "test-results/connect-home.png" });
});
