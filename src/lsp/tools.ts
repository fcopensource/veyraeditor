import { invoke } from "@tauri-apps/api/core";
import { monaco } from "../editor";
import { LspClient, type Host, type ServerOptions } from "./client";
import { liveServer } from "../live";
import liveServerIcon from "../assets/live-server.svg";
import liveServerReadme from "../../extensions/live-server/README.md?raw";
import { isNativeOn, setNativeOn, type NativeKey } from "../features/native";
import errorLensIcon from "../../extensions/error-lens/media/icon.png";
import errorLensReadme from "../../extensions/error-lens/README.md?raw";
import autoRenameIcon from "../../extensions/auto-rename-tag/media/icon.png";
import autoRenameReadme from "../../extensions/auto-rename-tag/README.md?raw";
import pathIcon from "../../extensions/path-intellisense/media/icon.png";
import pathReadme from "../../extensions/path-intellisense/README.md?raw";
import npmIcon from "../../extensions/npm-intellisense/media/icon.png";
import npmReadme from "../../extensions/npm-intellisense/README.md?raw";
import todoIcon from "../../extensions/todo-tree/media/icon.png";
import todoReadme from "../../extensions/todo-tree/README.md?raw";
import gitGraphIcon from "../../extensions/git-graph/media/icon.png";
import gitGraphReadme from "../../extensions/git-graph/README.md?raw";

/* Web language tools: what VS Code's most-installed web extensions provide, run as language servers. */

export type Tool = ServerOptions & {
  description: string; publisher: string;
  /** server: a language server (Node.js); formatter: Prettier; debugger: a debug adapter (see src/debug);
      cli: a command-line app Veyra installs and opens in its terminal (Claude Code);
      feature: built into Veyra itself, nothing to install (Live Server);
      native: one of Veyra's own extensions rebuilt into Veyra, on by default and switched off in Extensions. */
  kind: "server" | "formatter" | "debugger" | "cli" | "feature" | "native";
  /** For native tools: their version (the extension's), and the Veyra window they open, if any. */
  nativeVersion?: string; opens?: "todo" | "git";
  /** Open VSX / VS Code Marketplace ids this tool stands in for. */
  replaces: string[];
  /** Veyra's own products: their icon and README, instead of the marketplace extension's. */
  icon?: string; readme?: string;
  beta?: boolean;
  /** Monaco's built-in TypeScript features are switched off while this server runs, to avoid duplicates. */
  replacesBuiltinTypeScript?: boolean;
};
export type ToolState = { installed: boolean; version: string; enabled: boolean; running: "off" | "starting" | "running" | "failed"; error: string; busy: boolean };

const JS = ["javascript", "typescript"];
const STYLE = ["css", "scss", "less"];
let toolsDir = "";

const eslintSettings = (root: string) => ({
  validate: "on", packageManager: "npm", useESLintClass: false, experimental: {}, run: "onType", nodePath: null, quiet: false, onIgnoredFiles: "off",
  options: {}, rulesCustomizations: [], format: false, problems: { shortenToSingleLine: false }, codeActionOnSave: { enable: false, mode: "all" },
  codeAction: { disableRuleComment: { enable: true, location: "separateLine" }, showDocumentation: { enable: true } },
  workingDirectory: { mode: "location" }, workspaceFolder: { name: root.split(/[\\/]/).pop(), uri: monaco.Uri.file(root).toString() },
});
const tailwindSettings = {
  emmetCompletions: false, includeLanguages: {}, classAttributes: ["class", "className", "ngClass", "class:list"], classFunctions: [],
  validate: true, hovers: true, suggestions: true, codeActions: true, colorDecorators: true, showPixelEquivalents: true, rootFontSize: 16,
  lint: { cssConflict: "warning", invalidApply: "error", invalidScreen: "error", invalidVariant: "error", invalidConfigPath: "error", invalidTailwindDirective: "error", invalidSourceDirective: "error", recommendedVariantOrder: "warning" },
  experimental: { classRegex: [], configFile: null }, files: { exclude: ["**/.git/**", "**/node_modules/**", "**/.hg/**", "**/.svn/**"] },
};

/** Pyright's analysis settings: find the project's packages (venv, site-packages) and check open files as you type. */
const pythonAnalysis = { autoSearchPaths: true, useLibraryCodeForTypes: true, diagnosticMode: "openFilesOnly", typeCheckingMode: "standard", autoImportCompletions: true };

export const TOOLS: Tool[] = [
  { key: "typescript", name: "TypeScript & JavaScript (Node.js)", publisher: "typescript-language-server", kind: "server", languages: JS,
    description: "Full IntelliSense using your project's tsconfig and node_modules types: errors, auto-imports, refactors, organize imports, Node.js and React types.",
    replaces: ["vscode.typescript-language-features", "ms-vscode.vscode-typescript-next", "vscode.javascript", "vscode.typescript"], replacesBuiltinTypeScript: true,
    initializationOptions: () => ({ hostInfo: "veyra", preferences: { includeCompletionsForModuleExports: true, includeCompletionsWithInsertText: true, includeCompletionsWithSnippetText: true, includeInlayParameterNameHints: "literals", includeInlayFunctionLikeReturnTypeHints: false } }),
    settings: section => section === "" ? {} : section.startsWith("typescript") || section.startsWith("javascript") ? { format: {}, preferences: {} } : null },
  { key: "eslint", name: "ESLint", publisher: "Microsoft vscode-eslint", kind: "server", languages: [...JS, "vue", "svelte"],
    description: "Lint errors and warnings from your project's ESLint config as you type, with quick fixes and \"fix all\".",
    replaces: ["dbaeumer.vscode-eslint"], settings: (_section, root) => eslintSettings(root) },
  { key: "prettier", name: "Prettier", publisher: "Prettier", kind: "formatter", languages: [...JS, ...STYLE, "html", "json", "markdown", "yaml", "vue", "svelte", "graphql"],
    description: "Opinionated formatting with your project's Prettier version and config. Use Format Document, or turn on Format on save.",
    replaces: ["esbenp.prettier-vscode", "prettier.prettier-vscode"] },
  { key: "tailwind", name: "Tailwind CSS IntelliSense", publisher: "Tailwind Labs", kind: "server", languages: ["html", ...STYLE, ...JS, "vue", "svelte"],
    description: "Class name completion, hover previews of generated CSS, colour swatches and linting for Tailwind projects.",
    replaces: ["bradlc.vscode-tailwindcss"], settings: section => section === "editor" ? { tabSize: 2 } : section.startsWith("tailwindCSS") ? tailwindSettings : null },
  { key: "emmet", name: "Emmet", publisher: "olrtg/emmet-language-server", kind: "server", languages: ["html", ...STYLE, ...JS, "vue", "svelte"],
    description: "Expand abbreviations like ul>li*3 or div.card into full HTML and CSS, in markup, JSX and stylesheets.",
    replaces: ["vscode.emmet"], initializationOptions: () => ({ showSuggestionsAsSnippets: true, showExpandedAbbreviation: "always" }) },
  { key: "svelte", name: "Svelte", publisher: "Svelte", kind: "server", languages: ["svelte"],
    description: "Syntax, diagnostics, completions and go-to-definition for .svelte components.",
    replaces: ["svelte.svelte-vscode"], settings: () => ({}) },
  { key: "python", name: "Python (Pyright)", publisher: "Microsoft Pyright", kind: "server", languages: ["python"],
    description: "Type checking, errors as you type, completions, hover docs and go to definition for Python, from the engine behind Pylance. Uses your project's virtual environment.",
    replaces: ["ms-pyright.pyright", "ms-python.vscode-pylance", "ms-python.python", "detachhead.basedpyright"],
    settings: section => section === "python" ? { analysis: pythonAnalysis, venvPath: "", pythonPath: "" } : section === "python.analysis" ? pythonAnalysis : section.startsWith("python") || section.startsWith("pyright") ? {} : null },
  { key: "claude-code", name: "Claude Code", publisher: "Anthropic", kind: "cli", languages: [],
    description: "Anthropic's agentic coding assistant, running in Veyra's terminal inside your project: it reads your code, makes edits and runs commands with your approval. Needs a Claude Pro, Max, Team, Enterprise or Console account.",
    replaces: ["anthropic.claude-code"] },
  { key: "live-server", name: "Veyra Live Server", publisher: "Veyra", kind: "feature", languages: ["html", "css", "javascript"], icon: liveServerIcon, readme: liveServerReadme,
    description: "A local development server with live reload: save and the browser updates, and CSS changes apply without a reload. Click Go Live in the status bar, or right-click an HTML file. Also available for VS Code.",
    replaces: ["ritwickdey.LiveServer", "ms-vscode.live-server", "yandeu.five-server", "flightcoders.veyra-live-server", "flightcoders.live-server", "veyra.live-server"] },
  { key: "debugpy", name: "Python Debugger", publisher: "Microsoft debugpy", kind: "debugger", languages: ["python"],
    description: "Breakpoints, stepping, variables, call stack and a debug console for Python, powered by debugpy, the engine inside Microsoft's Python Debugger. Uses your project's virtual environment.",
    replaces: ["ms-python.debugpy", "fabioz.vscode-pydev-python-debugger"] },
  { key: "vue", name: "Vue (Volar)", publisher: "Vue", kind: "server", languages: ["vue"], beta: true,
    description: "Language support for .vue single-file components: template, script and style.",
    replaces: ["vue.volar", "Vue.volar", "octref.vetur"],
    initializationOptions: () => ({ typescript: { tsdk: `${toolsDir}/vue/node_modules/typescript/lib` }, vue: { hybridMode: false } }), settings: () => ({}) },
  // Veyra's own extensions, built in (src/features). They stand in for themselves and for the popular originals.
  { key: "error-lens", name: "Error Lens Veyra", publisher: "Veyra", kind: "native", nativeVersion: "1.0.0", languages: [], icon: errorLensIcon, readme: errorLensReadme,
    description: "See errors and warnings right where they happen: the message at the end of the line and the line gently tinted. The line you're typing on waits for a pause.",
    replaces: ["flightcoders.veyra-error-lens", "usernamehw.errorlens"] },
  { key: "auto-rename-tag", name: "Auto Rename Tag Veyra", publisher: "Veyra", kind: "native", nativeVersion: "1.0.0", languages: ["html", "xml", "jsx", "tsx", "vue", "svelte"], icon: autoRenameIcon, readme: autoRenameReadme,
    description: "Rename an HTML, XML or JSX tag and its closing tag changes with it, as you type. One undo puts both back.",
    replaces: ["flightcoders.veyra-auto-rename-tag", "formulahendry.auto-rename-tag"] },
  { key: "path-intellisense", name: "Path IntelliSense Veyra", publisher: "Veyra", kind: "native", nativeVersion: "1.0.0", languages: ["javascript", "typescript", "html", "css", "markdown"], icon: pathIcon, readme: pathReadme,
    description: "Autocomplete file paths as you type them: imports, require, src, href, CSS url() and Markdown links.",
    replaces: ["flightcoders.veyra-path-intellisense", "christian-kohler.path-intellisense"] },
  { key: "npm-intellisense", name: "Veyra npm IntelliSense", publisher: "Veyra", kind: "native", nativeVersion: "1.0.1", languages: ["javascript", "typescript"], icon: npmIcon, readme: npmReadme,
    description: "Autocomplete npm packages and Node built-ins in import and require, with versions, and catch imports whose package isn't in package.json.",
    replaces: ["flightcoders.veyra-npm-intellisense", "christian-kohler.npm-intellisense"] },
  { key: "todo-tree", name: "Todo Tree Veyra", publisher: "Veyra", kind: "native", nativeVersion: "1.0.0", languages: [], icon: todoIcon, readme: todoReadme, opens: "todo",
    description: "Every TODO, FIXME, BUG and HACK in your project in one list, grouped by file and filterable by tag. In Veyra it's the TODO window in the bottom panel.",
    replaces: ["flightcoders.veyra-todo-tree", "gruntfuggly.todo-tree"] },
  { key: "git-graph", name: "Git Graph Veyra", publisher: "Veyra", kind: "native", nativeVersion: "1.0.0", languages: [], icon: gitGraphIcon, readme: gitGraphReadme, opens: "git",
    description: "See your repository as a graph: every branch, merge and tag, with commit details. In Veyra it's the commit graph in Source Control.",
    replaces: ["flightcoders.veyra-git-graph", "mhutchie.git-graph"] },
];
export const toolFor = (extensionId: string) => TOOLS.find(tool => tool.replaces.some(id => id.toLowerCase() === extensionId.toLowerCase()));

/* ---------- Manager ---------- */
const enabledKey = "veyra.tools.enabled";
const readEnabled = () => { try { return new Set<string>(JSON.parse(localStorage.getItem(enabledKey) || "[]")); } catch { return new Set<string>(); } };
let enabled = readEnabled();
const installed = new Map<string, string>(); // key -> version
const clients = new Map<string, LspClient>();
const busy = new Set<string>();
let host: Host | null = null;
let nodeVersion = "", npmAvailable = false, pythonVersion = "", pythonPath = "", claudePath = "";
const listeners = new Set<() => void>();
const changed = () => listeners.forEach(listener => listener());
export const onToolsChange = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const environment = () => ({ node: nodeVersion, npm: npmAvailable, python: pythonVersion, pythonPath });

export function toolState(key: string): ToolState {
  const native = TOOLS.find(t => t.key === key && t.kind === "native");
  if (native) { const on = isNativeOn(key as NativeKey); return { installed: true, version: native.nativeVersion || "", enabled: on, busy: false, error: "", running: on ? "running" : "off" }; }
  if (TOOLS.find(t => t.key === key)?.kind === "feature") return { installed: true, version: "", enabled: true, busy: false, error: "", running: liveServer() ? "running" : "off" };
  const client = clients.get(key), version = installed.get(key) || "";
  return { installed: !!version, version, enabled: enabled.has(key), busy: busy.has(key), error: client?.error || "",
    running: !client ? "off" : client.state === "running" ? "running" : client.state === "failed" ? "failed" : client.state === "starting" ? "starting" : "off" };
}

export async function refreshTools() {
  try {
    const status = await invoke<{ node: string; npm: boolean; dir?: string; tools: { key: string; installed: boolean; version: string }[] } | null>("lsp_status");
    if (status) {
      nodeVersion = status.node; npmAvailable = status.npm; toolsDir = (status.dir || "").replace(/\\/g, "/");
      installed.clear(); for (const tool of status.tools) if (tool.installed) installed.set(tool.key, tool.version);
    }
  } catch { /* browser preview or backend unavailable */ }
  try {
    // Debuggers have their own runtime (Python) and installer (pip).
    const debug = await invoke<{ python: { path: string; version: string } | null; debugpy: string } | null>("dap_status");
    if (debug) {
      pythonVersion = debug.python?.version || ""; pythonPath = debug.python?.path || "";
      if (debug.debugpy) installed.set("debugpy", debug.debugpy); else installed.delete("debugpy");
    }
  } catch { /* browser preview or backend unavailable */ }
  try {
    const claude = await invoke<{ installed: boolean; version: string; path: string } | null>("claude_code_status");
    if (claude) { claudePath = claude.path; if (claude.installed) installed.set("claude-code", claude.version); else installed.delete("claude-code"); }
  } catch { /* browser preview or backend unavailable */ }
  changed();
}

function saveEnabled() { localStorage.setItem(enabledKey, JSON.stringify([...enabled])); }

/** Built-in TypeScript features step aside while the real TypeScript server runs. */
function setBuiltinTypeScript(on: boolean) {
  const ts = monaco.languages.typescript;
  const mode = { completionItems: on, hovers: on, documentSymbols: on, definitions: on, references: on, documentHighlights: on, rename: on, diagnostics: on, documentRangeFormattingEdits: on, signatureHelp: on, onTypeFormattingEdits: on, codeActions: on, inlayHints: on };
  ts.typescriptDefaults.setModeConfiguration(mode); ts.javascriptDefaults.setModeConfiguration(mode);
}

async function startTool(tool: Tool) {
  if (!host || !host.root() || tool.kind !== "server" || clients.has(tool.key)) return;
  const client = new LspClient(tool, host);
  client.onChange = () => {
    if (tool.replacesBuiltinTypeScript) setBuiltinTypeScript(client.state !== "running");
    if (client.state === "stopped") clients.delete(tool.key);
    changed();
  };
  clients.set(tool.key, client);
  changed();
  await client.start();
}

/** Start every enabled, installed server that has an open file in one of its languages. */
export function ensureServers() {
  if (!host?.root()) return;
  const languages = new Set(monaco.editor.getModels().map(model => model.getLanguageId()));
  for (const tool of TOOLS) if (tool.kind === "server" && enabled.has(tool.key) && installed.has(tool.key) && tool.languages.some(l => languages.has(l))) void startTool(tool);
}

export async function stopAll() {
  await Promise.all([...clients.values()].map(client => client.stop()));
  clients.clear(); setBuiltinTypeScript(true); changed();
}

export async function installTool(key: string) {
  const tool = TOOLS.find(t => t.key === key); if (!tool) throw new Error("Unknown tool");
  if (tool.kind === "cli") { runInTerminal("Install Claude Code", { script: "install-claude-code" }); return ""; }
  if (tool.kind === "feature") return ""; // part of Veyra: nothing to download
  busy.add(key); changed();
  try {
    const version = await invoke<string>(tool.kind === "debugger" ? "dap_install" : "lsp_install", { key });
    installed.set(key, version); enabled.add(key); saveEnabled();
    ensureServers();
    return version;
  } finally { busy.delete(key); changed(); }
}
export async function uninstallTool(key: string) {
  if (TOOLS.find(t => t.key === key)?.kind === "feature") return;
  busy.add(key); changed();
  try {
    if (TOOLS.find(t => t.key === key)?.kind === "debugger") {
      await invoke("dap_uninstall");
      installed.delete(key); enabled.delete(key); saveEnabled();
      return;
    }
    await clients.get(key)?.stop();
    await stopAll(); // the backend stops servers while files are removed
    await invoke("lsp_uninstall", { key });
    installed.delete(key); enabled.delete(key); saveEnabled();
    ensureServers();
  } finally { busy.delete(key); changed(); }
}
export async function setToolEnabled(key: string, on: boolean) {
  if (TOOLS.find(t => t.key === key)?.kind === "native") { setNativeOn(key as NativeKey, on); changed(); return; }
  if (on) enabled.add(key); else enabled.delete(key);
  saveEnabled();
  if (!on) await clients.get(key)?.stop();
  ensureServers(); changed();
}
/** Opens the Veyra window a native tool lives in (Todo Tree: the TODO window, Git Graph: Source Control). */
export function openNativeTool(key: string) {
  const tool = TOOLS.find(t => t.key === key);
  if (tool?.opens) window.dispatchEvent(new CustomEvent("veyra-menu", { detail: tool.opens === "todo" ? "view.todo" : "view.gitGraph" }));
}
export async function restartTool(key: string) { await clients.get(key)?.stop(); clients.delete(key); ensureServers(); }

let initialised = false;
/** Call once from the workbench. */
export function initLanguageTools(nextHost: Host) {
  host = nextHost;
  if (initialised) return;
  initialised = true;
  void refreshTools().then(ensureServers);
  monaco.editor.onDidCreateModel(() => setTimeout(ensureServers, 0));

  // Prettier: a formatter rather than a server. Registered once; active while enabled and installed.
  const prettier = TOOLS.find(t => t.key === "prettier")!;
  for (const language of prettier.languages) monaco.languages.registerDocumentFormattingEditProvider(language, {
    displayName: "Prettier",
    async provideDocumentFormattingEdits(model) {
      if (!host || !enabled.has("prettier") || !installed.has("prettier")) return [];
      const root = monaco.Uri.file(host.root()).path, path = decodeURIComponent(model.uri.path);
      if (!path.toLowerCase().startsWith(decodeURIComponent(root).toLowerCase() + "/")) return [];
      try {
        const text = await invoke<string>("prettier_format", { path: path.slice(decodeURIComponent(root).length + 1), text: model.getValue() });
        return text === model.getValue() ? [] : [{ range: model.getFullModelRange(), text }];
      } catch (error) { host.notify(String(error)); return []; }
    },
  });

  // Navigation (go to definition, references, symbols) into another file opens it as a tab.
  monaco.editor.registerEditorOpener({
    openCodeEditor(_source, resource, selection) {
      if (!host) return false;
      const root = decodeURIComponent(monaco.Uri.file(host.root()).path), path = decodeURIComponent(resource.path);
      if (!path.toLowerCase().startsWith(root.toLowerCase() + "/")) return false;
      const position = selection && "startLineNumber" in selection ? { line: selection.startLineNumber, column: selection.startColumn } : selection && "lineNumber" in selection ? { line: selection.lineNumber, column: selection.column } : { line: 1, column: 1 };
      host.openFile(path.slice(root.length + 1), position.line, position.column);
      return true;
    },
  });
}

/* ---------- Terminal tools (Claude Code) ---------- */
export type TerminalRequest = { name: string; program?: string; args?: string[]; script?: "install-claude-code" };
/** Ask the workbench to open a new terminal tab and run something in it (handled in App). */
export function runInTerminal(name: string, request: Omit<TerminalRequest, "name">) {
  window.dispatchEvent(new CustomEvent<TerminalRequest>("veyra-run-in-terminal", { detail: { name, ...request } }));
}
/** Start Claude Code in a new terminal tab, in the open project. */
export function openClaudeCode() {
  if (!claudePath) throw new Error("Claude Code isn't installed yet.");
  runInTerminal("Claude Code", { program: claudePath });
}
/** Claude Code's own sign-in (`claude auth login`): it opens Claude's page in the browser. It runs in a terminal tab
 *  because Claude Code may ask for a code to be pasted; Veyra never sees the sign-in. */
export function signInClaude() {
  if (!claudePath) throw new Error("Claude Code isn't installed yet.");
  runInTerminal("Sign in to Claude", { program: claudePath, args: ["auth", "login"] });
}
export function signOutClaude() {
  if (!claudePath) throw new Error("Claude Code isn't installed yet.");
  runInTerminal("Sign out of Claude", { program: claudePath, args: ["auth", "logout"] });
}
