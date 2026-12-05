import { test, expect, type Page } from "@playwright/test";

// Zen mode, zoom, clean-up on save, Markdown preview, Reopen Closed Editor and Toggle Panel (0.13).
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const files: Record<string, string> = {
      "src/a.ts": "const a = 1;   \nconst b = 2;\t",
      "src/App.tsx": 'export const greeting = "Hello Veyra";\n',
      "README.md": "# Example project\nline one  \nline two",
    };
    const directories = new Set(["", "src"]);
    const parent = (path: string) => path.split("/").slice(0, -1).join("/");
    Object.assign(window, { testFiles: files, __TAURI_INTERNALS__: {
      transformCallback: () => 1, unregisterCallback: () => {},
      invoke: async (cmd: string, args: Record<string, any> = {}) => {
        if (cmd === "choose_folder") return "/tmp/extras-project";
        if (cmd === "list_directory") {
          const path = args.path || "";
          return [
            ...Array.from(directories).filter(entry => entry !== "" && parent(entry) === path).map(entry => ({ path: entry, name: entry.split("/").at(-1)!, directory: true })),
            ...Object.keys(files).filter(entry => parent(entry) === path).map(entry => ({ path: entry, name: entry.split("/").at(-1)!, directory: false })),
          ];
        }
        if (cmd === "project_files") return Object.keys(files);
        if (cmd === "read_file") { if (!(args.path in files)) throw "Not found"; return files[args.path]; }
        if (cmd === "save_file") { if (files[args.path] !== args.original) throw "File changed on disk"; files[args.path] = args.content; return; }
        if (cmd === "git_status") return "## main\n";
        if (cmd === "plugin:event|listen") return 1;
        return null;
      },
    }, __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} } });
  });
});

async function openProject(page: Page, prefs: Record<string, unknown> = {}) {
  await page.addInitScript(value => localStorage.setItem("veyra.preferences", value), JSON.stringify(prefs));
  await page.goto("/");
  await page.getByRole("button", { name: "Open a project", exact: false }).click();
  await page.locator('.tree-row[title="src"]').click();
}
async function openFile(page: Page, path: string) {
  await page.locator(`.tree-row[title="${path}"]`).click();
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
  await page.locator(".monaco-editor textarea").first().focus();
}
/** Puts the cursor at the end of the file (Meta+End depends on the host). */
async function toEnd(page: Page, lastLine: string) {
  await page.locator(".view-line", { hasText: lastLine }).last().click();
  await page.keyboard.press("End");
}
const disk = (page: Page, path: string) => page.evaluate(p => (window as any).testFiles[p] as string, path);

test("clean-up on save trims trailing whitespace and adds a final newline, but keeps Markdown line breaks", async ({ page }) => {
  await openProject(page, { trimTrailingWhitespace: true, insertFinalNewline: true });
  await openFile(page, "src/a.ts");
  await page.keyboard.press("Meta+Home");
  await page.keyboard.type("// x");
  await page.keyboard.press("Meta+s");
  await expect(page.locator(".status-ready")).toContainText("All saved");
  expect(await disk(page, "src/a.ts")).toBe("// xconst a = 1;\nconst b = 2;\n");
  // One Undo takes the clean-up back, in the editor.
  await page.keyboard.press("Meta+z");
  await expect(page.locator(".status-ready")).toContainText("1 unsaved");
  await page.keyboard.press("Meta+Shift+z");
  await expect(page.locator(".status-ready")).toContainText("All saved");

  await openFile(page, "README.md");
  await toEnd(page, "line two");
  await page.keyboard.type("!");
  await page.keyboard.press("Meta+s");
  await expect(page.locator(".status-ready")).toContainText("All saved");
  expect(await disk(page, "README.md")).toBe("# Example project\nline one  \nline two!\n");
});

test("without the settings, saving leaves whitespace alone", async ({ page }) => {
  await openProject(page);
  await openFile(page, "src/a.ts");
  await page.keyboard.press("Meta+Home");
  await page.keyboard.type("// x");
  await page.keyboard.press("Meta+s");
  await expect(page.locator(".status-ready")).toContainText("All saved");
  expect(await disk(page, "src/a.ts")).toBe("// xconst a = 1;   \nconst b = 2;\t");
});

test("Zen mode hides the side bars and comes back with Esc Esc or the Exit button", async ({ page }) => {
  await openProject(page);
  await openFile(page, "src/App.tsx");
  await expect(page.locator(".sidebar")).toBeVisible();
  await page.keyboard.press("Meta+k");
  await page.keyboard.press("z");
  await expect(page.locator(".app")).toHaveClass(/\bzen\b/);
  await expect(page.locator(".activity")).toBeHidden();
  await expect(page.locator(".statusbar")).toBeHidden();
  await expect(page.locator(".sidebar")).toHaveCount(0);
  await page.screenshot({ path: "test-results/zen.png" });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(page.locator(".app")).not.toHaveClass(/\bzen\b/);
  await expect(page.locator(".activity")).toBeVisible();
  await expect(page.locator(".sidebar")).toBeVisible();

  // From the command palette, and out again with the button.
  await page.keyboard.press("Meta+Shift+p");
  await page.keyboard.type("Zen");
  await page.keyboard.press("Enter");
  await expect(page.locator(".app")).toHaveClass(/\bzen\b/);
  await page.getByRole("button", { name: "Exit Zen mode" }).click();
  await expect(page.locator(".app")).not.toHaveClass(/\bzen\b/);
});

test("zoom in, out and reset change the editor font and line height", async ({ page }) => {
  await openProject(page);
  await openFile(page, "src/App.tsx");
  const prefs = () => page.evaluate(() => JSON.parse(localStorage.getItem("veyra.preferences") || "{}"));
  await page.keyboard.press("Meta+Equal");
  await page.keyboard.press("Meta+Equal");
  await expect(page.locator(".status-text")).toContainText("Editor font size 16");
  expect(await prefs()).toMatchObject({ fontSize: 16, lineHeight: 27 });
  await page.keyboard.press("Meta+Minus");
  await expect(page.locator(".status-text")).toContainText("Editor font size 15");
  await page.keyboard.press("Meta+0");
  await expect(page.locator(".status-text")).toContainText("Editor font size 14");
  expect(await prefs()).toMatchObject({ fontSize: 14, lineHeight: 23 });
});

test("Markdown preview opens beside the editor and follows the text", async ({ page }) => {
  await openProject(page);
  await openFile(page, "README.md");
  await page.keyboard.press("Meta+Shift+v");
  const preview = page.locator(".markdown-preview");
  await expect(preview.locator("h1")).toHaveText("Example project");
  await toEnd(page, "line two");
  await page.keyboard.type("\n\n## Added live");
  await expect(preview.locator("h2")).toHaveText("Added live");
  await page.screenshot({ path: "test-results/markdown-preview.png" });
  // Not on other files.
  await openFile(page, "src/App.tsx");
  await expect(preview).toHaveCount(0);
  await page.locator('.tree-row[title="README.md"]').click();
  await expect(preview).toBeVisible();
  await page.getByRole("button", { name: "Close preview" }).click();
  await expect(preview).toHaveCount(0);
});

test("Reopen Closed Editor brings back the last closed tab", async ({ page }) => {
  await openProject(page);
  await openFile(page, "src/a.ts");
  await openFile(page, "src/App.tsx");
  await page.keyboard.press("Meta+w");
  await expect(page.getByRole("tab", { name: "App.tsx" })).toHaveCount(0);
  await page.keyboard.press("Meta+Shift+t");
  await expect(page.getByRole("tab", { name: "App.tsx" })).toBeVisible();
});

test("Toggle Panel hides and brings back the bottom panel", async ({ page }) => {
  await openProject(page);
  await page.getByRole("button", { name: "Problems", exact: true }).click();
  await expect(page.locator(".problems-panel")).toBeVisible();
  await page.locator(".tree").click();
  await page.keyboard.press("Meta+j");
  await expect(page.locator(".problems-panel")).toHaveCount(0);
  await page.keyboard.press("Meta+j");
  await expect(page.locator(".problems-panel")).toBeVisible();
});
