<div align="center">

<img src="public/veyra.png" alt="Veyra Studio logo" width="112" />

# Veyra Studio

### The free, lightweight AI code editor and VS Code alternative: the same editor, a fraction of the weight.

[![Typing SVG](https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=22&duration=2600&pause=800&color=68F4D1&center=true&vCenter=true&width=820&lines=Same+editor.+Same+shortcuts.+Lighter+on+memory.;A+native+Rust+app.+No+bundled+browser.;Claude+Code+AI+built+in.+No+telemetry.;Windows+%E2%80%A2+macOS+%E2%80%A2+Linux.)](https://veyraeditor.com)

Veyra Studio is an open-source **code editor for Windows, macOS and Linux** built on **Monaco** (the editor inside VS Code)
in a native **Rust + Tauri** app. Installers are **7–12 MB**, it starts fast, and Git, a real terminal, IntelliSense,
a Python debugger, Live Server, **Claude Code AI** and **Veyra Connect** (video calls, screen sharing and live code with your team) are built in. No telemetry.

[![Latest release](https://img.shields.io/github/v/release/fcopensource/veyraeditor?label=release&color=68F4D1)](https://github.com/fcopensource/veyraeditor/releases/latest)
[![Release build](https://img.shields.io/github/actions/workflow/status/fcopensource/veyraeditor/release.yml?label=build)](https://github.com/fcopensource/veyraeditor/actions/workflows/release.yml)
[![Downloads](https://img.shields.io/github/downloads/fcopensource/veyraeditor/total?color=9673FF)](https://github.com/fcopensource/veyraeditor/releases)
[![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux-4CDCF2)](#-download)
[![Microsoft Store](https://img.shields.io/badge/Microsoft%20Store-available-0078D4?logo=microsoft&logoColor=white)](https://apps.microsoft.com/detail/XP8LKHC447THM1)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](LICENSE)

[![Tauri](https://img.shields.io/badge/Tauri-2-24C8D8?logo=tauri&logoColor=white)](https://tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-native_backend-000000?logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![Monaco](https://img.shields.io/badge/Monaco-Editor-007ACC?logo=visualstudiocode&logoColor=white)](https://microsoft.github.io/monaco-editor/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

**[⬇️ Download](#-download)** · [Website](https://veyraeditor.com) · [Veyra vs VS Code](#-veyra-vs-vs-code) · [What's new](#-whats-new-in-014) · [Veyra Connect](#-veyra-connect-meet-where-the-code-is) · [Features](#-features) · [Products](#-more-from-flightcoders) · [FAQ](#-faq) · [Build from source](#-build-from-source)

</div>

<br/>

<p align="center">
  <img src="docs/screenshots/veyra-editor.png" alt="Veyra Studio, a lightweight AI code editor and VS Code alternative: a TypeScript project open with the file tree, Git status badges, the outline and syntax highlighting" width="100%" />
</p>

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/launch-screen.png" alt="The Veyra Studio launch screen with the hummingbird mascot" /><br/><sub><b>The hummingbird</b> launch screen</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/welcome.png" alt="The Veyra Studio Welcome page with Recent Projects" /><br/><sub><b>Recent Projects</b>: reopen any project in one click</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/search-everywhere.png" alt="Search Everywhere in Veyra Studio, opened by tapping Shift twice" /><br/><sub><b>Search Everywhere</b>: tap Shift twice</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/markdown-preview.png" alt="Veyra Studio's live Markdown preview beside a README: headings, a code block and a table" /><br/><sub><b>Markdown preview</b>: live, beside your file (Ctrl+Shift+V)</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="website/public/blog/veyra-connect-room.png" alt="A Veyra Connect room in Veyra Studio: a shared screen, three people on camera and a chat with highlighted code" /><br/><sub><b>Veyra Connect</b>: video, voice and screen sharing in the editor</sub></td>
    <td width="50%" align="center"><img src="website/public/blog/claude-code-panel.png" alt="The Claude Code AI panel in Veyra Studio showing a proposed edit as a diff" /><br/><sub><b>Claude Code AI</b>: every edit shown as a diff</sub></td>
  </tr>
</table>

## 💡 Why Veyra?

- **Same editor as VS Code.** Monaco, IntelliSense, multi-cursor, the command palette and the shortcuts you already know.
- **Lighter on memory.** One small Rust process and the web view built into your OS: no bundled Chromium, no Node.js runtime, no extension host.
- **Small and quick.** Installers are 7–12 MB on Windows, macOS and Linux (`.deb`/`.rpm`). VS Code's are about 100 MB.
- **Everything included.** Git, a real terminal, Live Server, a Python debugger and popular extensions work out of the box.
- **Meet where the code is.** Veyra Connect puts video, voice, screen sharing, chat and live code with named cursors inside the editor. VS Code has no built-in calls.
- **AI built in, on your terms.** A Claude Code panel beside your code: ask about a selection, Fix with Claude, and approve every edit as a diff. It uses your own Claude account and only sends what you ask it to. No telemetry.

---

## 🆚 Veyra vs VS Code

Veyra is for developers who love VS Code's editor but not its weight.

| | **Veyra Studio** | VS Code |
| --- | --- | --- |
| **Built with** | Rust + the system web view (Tauri) | Electron (bundled Chromium + Node.js) |
| **Installer size** | 7–12 MB (the self-contained Linux AppImage is larger) | ~100 MB |
| **Memory** | Lighter: one Rust process plus the OS web view | Heavier: its own browser engine, plus window, GPU and extension-host processes |
| **Editor** | Monaco, the same engine | Monaco |
| **Shortcuts** | VS Code's, plus Android Studio's **Shift Shift** and **Ctrl+E** | VS Code's |
| **Built in** | Git, terminal, Live Server, Error Lens, Todo Tree, Git Graph, path & npm IntelliSense | Git and terminal; the rest are extensions |
| **Video calls & pair programming** | **Veyra Connect**: camera, voice, screen sharing, chat and live code, up to 50 people | None built in; the Live Share extension is in maintenance mode, with no voice or video |
| **AI** | **Claude Code** built in, beside your code; every edit is a diff you approve (uses your own Claude account) | GitHub Copilot (extension) |
| **Telemetry** | None | On by default |
| **Price** | Free, MIT licensed | Free |

**Fair to know:** VS Code extensions that run their own code don't work in Veyra yet (themes and snippets from Open VSX do, and the most popular extensions are built in), and the debugger covers Python today. Both are on the [roadmap](#-roadmap). See the memory difference yourself: open the same project in both and compare them in Task Manager or Activity Monitor ([how](https://veyraeditor.com/blog/lightweight-vs-code-alternative-less-memory)).

---

## 🎉 What's new in 0.14

- 🎥 **Veyra Connect**: live rooms for coders, built in. Video and voice with a camera check before you join, screen sharing, chat with highlighted code, live code with named cursors, raised hands, recordings and host controls. Screen sharing is picture only, so there is no echo.
- 🧘 **Zen mode** (Ctrl+K Z): everything but your code steps aside.
- 🔍 **Editor zoom** (Ctrl/⌘ + = and -) and a live **Markdown preview** (Ctrl+Shift+V).
- 🧹 **Tidy files on save**: trim trailing whitespace and insert a final newline (off until you turn them on).
- 🍎 **Notarized Mac downloads**: the .dmg files are signed and notarized by Apple.
- ✨ **Claude Code panel** (since 0.12.1, optional): chat with Claude Code beside your code; every edit is a diff you approve.

Full notes in the [changelog](CHANGELOG.md).

---

## 🎥 Veyra Connect: meet where the code is

Microsoft removed Live Share from Visual Studio in November 2026, and the VS Code extension is in maintenance mode. Veyra Connect is built into Veyra Studio instead:

| | |
| --- | --- |
| **Video & voice** | A camera and microphone check before you join, a ring around whoever speaks, echo cancellation and noise suppression |
| **Screen sharing** | Up to 1080p, picture only; anyone can watch full screen or save a screenshot |
| **Live code** | Share the file you have open: everyone follows as you type, with a named cursor each. The host can let guests edit |
| **Chat** | Markdown and highlighted code; right-click a selection → Send to Veyra Connect Chat |
| **Host controls** | Lock the room, mute or remove someone, allow editing, end the room for everyone |
| **Privacy** | Signed-in members only, single-room passes, encrypted connections (not end-to-end), recordings saved only on your computer |

<p align="center">
  <img src="website/public/blog/veyra-connect-live-code.png" alt="Veyra Connect live code: a shared file typed in by the host and a guest, with the People tab and host controls" width="900" />
</p>

More: [veyraeditor.com/connect](https://veyraeditor.com/connect) · [FaceSync, the camera side](https://veyraeditor.com/facesync) · [Live Share alternative](https://veyraeditor.com/live-share-alternative)

---

## 📥 Download

**[Download the latest release](https://github.com/fcopensource/veyraeditor/releases/latest)**, or get it from **[veyraeditor.com/download](https://veyraeditor.com/download)**.

| Platform | Installer | Notes |
| --- | --- | --- |
| **Windows** 10 / 11 | [Microsoft Store](https://apps.microsoft.com/detail/XP8LKHC447THM1) (recommended) · `Veyra.Studio_x.y.z_x64-setup.exe` · `.msi` | WebView2 is installed automatically if missing |
| **macOS** · Apple silicon | `Veyra.Studio_x.y.z_aarch64.dmg` | macOS 11 or newer |
| **macOS** · Intel | `Veyra.Studio_x.y.z_x64.dmg` | macOS 11 or newer |
| **Linux** | `.AppImage` (any distro) · `.deb` (Ubuntu/Debian) · `.rpm` (Fedora) | Requires WebKitGTK 4.1 |

**Veyra updates itself.** Installed copies check for new versions, verify the download's signature, and turn the top-right button into **Update** when one is ready.

> [!NOTE]
> The Microsoft Store version is signed and trusted by Windows. The GitHub installers are not yet signed by Microsoft or Apple. On **Windows**, SmartScreen may show *"Windows protected your PC"*: choose **More info → Run anyway**. On **macOS**, drag the app to Applications and open it once, then go to **System Settings → Privacy & Security → Open Anyway**.

---

## ✨ Features

| Area | What you get |
| --- | --- |
| **Editor** | Monaco (the editor behind VS Code): syntax highlighting for 80+ languages, multi-cursor, find & replace, formatting, sticky scroll, minimap |
| **Navigation** | Search Everywhere (**Shift Shift**), Recent Files (**Ctrl/⌘ + E**), Recent Projects, Quick Open, command palette, go to symbol and line |
| **Language tools** | One-click IntelliSense from the language servers VS Code uses: TypeScript/JavaScript, ESLint, Prettier, Tailwind CSS, Emmet, Svelte, Vue and **Python (Pyright)** |
| **Built-in extensions** | Error Lens, Auto Rename Tag, Path IntelliSense, npm IntelliSense, Todo Tree, Git Graph and Live Server, each switchable in Extensions |
| **Debugger** | Python debugging like VS Code: breakpoints, stepping, variables, watch, call stack and a Debug Console |
| **Explorer** | Real local folders, nested create, rename, copy/paste, duplicate, drag-and-drop, multi-select, move to Trash, reveal in Finder/File Explorer |
| **Terminal** | Real shells via a native PTY: PowerShell on Windows, your login shell on macOS/Linux. Multiple named sessions and "Run active file" |
| **Git** | Gutter markers, file-tree badges, side-by-side diffs, staging, commits, branches, sync, stash, history and a commit graph |
| **TODO window** | Every TODO, FIXME, HACK, XXX and BUG comment in the project, grouped by file and filterable by tag |
| **Health monitor** | A live 0–100 score with checks for responsiveness, memory, errors, Git and your toolchain, each with a fix |
| **Safe saving** | Atomic writes and protection against overwriting files changed elsewhere |
| **Extensions** | Open VSX marketplace with icons, ratings and a page per extension; themes and snippets install directly |
| **Customization** | A dark Islands theme inspired by Android Studio, a light theme, fonts, word wrap, minimap, resizable panels, split view |
| **Veyra Connect** | Live rooms: camera and voice with a check before you join, a speaking ring, screen sharing up to 1080p, chat with highlighted code, live code with named cursors, raised hands, local recordings and host controls |
| **Claude Code panel** | Optional: chat with Claude Code beside your code (Ctrl+Alt+C), with every edit shown as a diff and every command needing your OK |
| **Focus & reading** | Zen mode (Ctrl+K Z), editor zoom (Ctrl/⌘ + = / -), and a live Markdown preview (Ctrl+Shift+V) |
| **Updates** | Signed automatic updates on every platform |

---

## 🧩 More from FlightCoders

Veyra is made by **[FlightCoders](https://veyraeditor.com/flightcoders)**. We also publish free tools for VS Code, JetBrains IDEs, browsers and Windows: **24 VS Code extensions** (1,250+ installs) and **7 JetBrains plugins** (300+ downloads). The live counts below come straight from each marketplace.

### Salesforce Studio: an LWC and Apex editor with AI

**[Salesforce Studio](https://veyraeditor.com/salesforce-studio)** opens your org's Lightning Web Components, Aura, Apex and Visualforce from any Salesforce tab: one click to connect, Ctrl+S saves to the org, and **Veyra AI** that knows your whole org writes, fixes and explains the code. Free.

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/goeclmlgbldldpcdhddkdpkjpohghafn?label=Chrome%20Web%20Store&logo=googlechrome&logoColor=white&color=4285F4)](https://chromewebstore.google.com/detail/salesforce-studio/goeclmlgbldldpcdhddkdpkjpohghafn)
[![Users](https://img.shields.io/chrome-web-store/users/goeclmlgbldldpcdhddkdpkjpohghafn?logo=googlechrome&logoColor=white&color=34A853)](https://chromewebstore.google.com/detail/salesforce-studio/goeclmlgbldldpcdhddkdpkjpohghafn)
[![Firefox Add-ons](https://img.shields.io/amo/v/salesforce-studio?label=Firefox%20Add-ons&logo=firefoxbrowser&logoColor=white&color=FF7139)](https://addons.mozilla.org/firefox/addon/salesforce-studio/)

For Chrome, Edge, Brave and Firefox.

### VS Code, Cursor and VSCodium extensions

[All on the VS Code Marketplace](https://marketplace.visualstudio.com/publishers/flightcoders) · [Open VSX](https://open-vsx.org/namespace/flightcoders) · [veyraeditor.com/extensions](https://veyraeditor.com/extensions)

| Extension | What it does | Installs |
| --- | --- | --- |
| [**Veyra Live Server**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-live-server) | Live reload on save; CSS updates without a reload | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-live-server?label=&color=68F4D1) |
| [**Pets Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-pets) | A cat, dog, fox, bunny or panda that lives in your editor | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-pets?label=&color=68F4D1) |
| [**Error Lens Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-error-lens) | Errors and warnings at the end of their lines | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-error-lens?label=&color=68F4D1) |
| [**Auto Rename Tag Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-auto-rename-tag) | Rename an HTML, JSX or XML tag and its pair follows | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-auto-rename-tag?label=&color=68F4D1) |
| [**Veyra Container Studio**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-docker) | Docker containers, images, volumes and Compose | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-docker?label=&color=68F4D1) |
| [**Veyra Query Lens**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-mongodb) | An index advisor for the MongoDB queries in your code | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-mongodb?label=&color=68F4D1) |
| [**Veyra Document Viewer**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-document-viewer) | Open Word, PowerPoint and Excel files in VS Code | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-document-viewer?label=&color=68F4D1) |
| [**CodeSnap Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-codesnap) | Turn code into beautiful images to share | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-codesnap?label=&color=68F4D1) |
| [**Veyra API Client**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-api-client) | Send REST and GraphQL requests, organise collections | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-api-client?label=&color=68F4D1) |
| [**Veyra npm IntelliSense**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-npm-intellisense) | Autocomplete npm packages, subpaths and Node built-ins | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-npm-intellisense?label=&color=68F4D1) |
| [**Veyra Live Values**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-live-values) | See console.log values next to the line that printed them | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-live-values?label=&color=68F4D1) |
| [**Todo Tree Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-todo-tree) | Every TODO, FIXME, BUG and HACK in one tree | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-todo-tree?label=&color=68F4D1) |
| [**Veyra MCP Studio**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-mcp-studio) | Manage, test and inspect MCP servers for AI tools | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-mcp-studio?label=&color=68F4D1) |
| [**Veyra Port Manager**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-port-manager) | See and free the ports your dev servers use | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-port-manager?label=&color=68F4D1) |
| [**Code Garden Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-garden) | A garden that grows while you code | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-garden?label=&color=68F4D1) |
| [**Git Graph Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-git-graph) | Your repository as a graph | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-git-graph?label=&color=68F4D1) |
| [**Veyra Blast Radius**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-blast-radius) | See what your change can break before you commit | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-blast-radius?label=&color=68F4D1) |
| [**Veyra Rewind**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-rewind) | Local history and time travel for every file | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-rewind?label=&color=68F4D1) |
| [**Veyra Env**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-env) | Catch missing or leaked .env variables | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-env?label=&color=68F4D1) |
| [**Veyra Code Guard**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-code-guard) | A security reviewer for code in any language | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-code-guard?label=&color=68F4D1) |
| [**Veyra Wrapped**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-wrapped) | Your Git history as a story to share | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-wrapped?label=&color=68F4D1) |
| [**Veyra Aura**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-aura) | Your coding aura: farm it, rank up, share it | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-aura?label=&color=68F4D1) |
| [**Veyra Hotspots**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-hotspots) | A heat map of the files where bugs live | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-hotspots?label=&color=68F4D1) |
| [**Project Manager Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-project-manager) | Switch between projects in a keystroke | ![installs](https://img.shields.io/visual-studio-marketplace/i/flightcoders.veyra-project-manager?label=&color=68F4D1) |

### JetBrains plugins (IntelliJ IDEA, WebStorm, PyCharm, Android Studio and more)

[All on JetBrains Marketplace](https://plugins.jetbrains.com/vendor/flightcoders) · [veyraeditor.com/jetbrains](https://veyraeditor.com/jetbrains)

| Plugin | What it does | Downloads |
| --- | --- | --- |
| [**Veyra Neon Vice**](https://plugins.jetbrains.com/plugin/36364-veyra-neon-vice) | An 80s neon-night theme, with a daylight variant | ![downloads](https://img.shields.io/jetbrains/plugin/d/36364?label=&color=9673FF) |
| [**Veyra Aurora**](https://plugins.jetbrains.com/plugin/36363-veyra-aurora) | The northern lights, as an IDE theme | ![downloads](https://img.shields.io/jetbrains/plugin/d/36363?label=&color=9673FF) |
| [**Veyra Theme**](https://plugins.jetbrains.com/plugin/36164-veyra-theme) | Your IDE in coral, amber and violet (dark and light) | ![downloads](https://img.shields.io/jetbrains/plugin/d/36164?label=&color=9673FF) |
| [**Device Lab Veyra**](https://plugins.jetbrains.com/plugin/36156-device-lab-veyra) | Test your Android app the way users really use it | ![downloads](https://img.shields.io/jetbrains/plugin/d/36156?label=&color=9673FF) |
| [**Aura Veyra**](https://plugins.jetbrains.com/plugin/36361-aura-veyra) | Your coding aura, in JetBrains IDEs | ![downloads](https://img.shields.io/jetbrains/plugin/d/36361?label=&color=9673FF) |
| [**Port Manager Veyra**](https://plugins.jetbrains.com/plugin/36142-port-manager-veyra) | "Port 3000 is already in use?" Not anymore | ![downloads](https://img.shields.io/jetbrains/plugin/d/36142?label=&color=9673FF) |
| [**Hotspots Veyra**](https://plugins.jetbrains.com/plugin/36310-hotspots-veyra) | A living heat map of your codebase | ![downloads](https://img.shields.io/jetbrains/plugin/d/36310?label=&color=9673FF) |

<p align="center">
  <img src="website/public/aurora-jetbrains-hero.webp" alt="The Veyra Aurora theme in a JetBrains IDE" width="49%" />
  <img src="website/public/neon-vice-jetbrains-hero.webp" alt="The Veyra Neon Vice theme in a JetBrains IDE" width="49%" />
</p>

### Apps and browser extensions

| Product | What it is | Get it |
| --- | --- | --- |
| **Salesforce Studio** | Edit LWC, Apex and Aura in the browser, saved straight to your org | [Chrome](https://chromewebstore.google.com/detail/salesforce-studio/goeclmlgbldldpcdhddkdpkjpohghafn) · [Firefox](https://addons.mozilla.org/firefox/addon/salesforce-studio/) |
| **Veyra PDF** | Edit, sign, merge and organise PDFs offline on Windows | [Microsoft Store](https://apps.microsoft.com/detail/XP89HQ4DMX824K) |
| **BaazCyber Antivirus** | Real-time protection for Windows with a clean, fast interface | [veyraeditor.com/baazcyber](https://veyraeditor.com/baazcyber) |

--- | --- |
| [**Veyra Blast Radius**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-blast-radius) | See every file, page, route and test your change can break, and run only the affected tests |
| [**Veyra Hotspots**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-hotspots) | A heat map of your codebase: find the complex, often-changed files where bugs live |
| [**Veyra Rewind**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-rewind) | Local history and time travel for every file; find code you deleted |
| [**Code Garden Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-garden) | A garden that grows while you code: saves water it, commits make flowers bloom |
| [**Veyra Live Server**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-live-server) | Live reload on save; CSS updates without a reload |
| [**Error Lens Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-error-lens) | Errors and warnings at the end of their lines |
| [**Auto Rename Tag Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-auto-rename-tag) | Rename an HTML, XML or JSX tag and its pair follows |
| [**Pets Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-pets) | A cat, dog, fox, bunny or panda that lives in your editor |
| [**Veyra Container Studio**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-docker) | Docker containers, images, volumes and Compose |
| [**Veyra Query Lens**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-mongodb) | An index advisor for the MongoDB queries in your code |
| [**Git Graph Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-git-graph) | Your repository as a graph |
| [**Todo Tree Veyra**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-todo-tree) | Every TODO in your project, in one tree |
| [**Veyra Port Manager**](https://marketplace.visualstudio.com/items?itemName=flightcoders.veyra-port-manager) | See and free the ports your dev servers use |

See all of them at **[veyraeditor.com/extensions](https://veyraeditor.com/extensions)**.

---

## ⌨️ Keyboard shortcuts

Shortcuts follow your platform: **Ctrl** on Windows/Linux, **⌘** on macOS.

| Shortcut | Action |
| --- | --- |
| `Shift` `Shift` | Search Everywhere: files and actions |
| `Ctrl/⌘ + E` | Recent files |
| `Ctrl/⌘ + P` · `Ctrl/⌘ + Shift + P` | Quick Open · Command palette |
| `Ctrl/⌘ + O` · `Ctrl/⌘ + N` | Open folder · New file |
| `Ctrl/⌘ + S` · `Ctrl/⌘ + Shift + S` | Save · Save all |
| `Ctrl/⌘ + F` · `Ctrl/⌘ + Shift + F` | Find in file · Search workspace |
| `Ctrl/⌘ + D` · `Ctrl/⌘ + Shift + L` | Add next occurrence · Select all occurrences |
| `F12` · `Shift + F12` · `Ctrl + G` | Go to definition · References · Line |
| `Ctrl/⌘ + B` | Toggle sidebar |
| ``Ctrl + ` `` · ``Ctrl + Shift + ` `` | Terminal · New terminal |
| `F5` · `Shift + F5` · `F9` · `F10` · `F11` | Debug · Stop · Breakpoint · Step over · Step into |
| `Alt + L` `Alt + O` | Open with Live Server |
| `Ctrl/⌘ + ,` | Settings |

---

## ❓ FAQ

**Is Veyra Studio free?**
Yes. It's free and open source under the MIT license, with no account, no paid tier and no telemetry.

**Is Veyra a VS Code fork?**
No. Veyra uses Monaco, the editor component inside VS Code, in its own native app built with Rust and Tauri. That's why it's so much smaller.

**Can I use my VS Code extensions?**
Themes and snippets from Open VSX install directly, and the most popular extensions (ESLint, Prettier, Tailwind, Live Server, Error Lens, Todo Tree, Git Graph and more) are built in. Extensions that run their own code need an extension host, which is on the roadmap.

**Does Veyra have AI?**
Yes. Since 0.12.1 Veyra has a **Claude Code** panel beside your code (Ctrl+Alt+C): ask about a selection, use Fix with Claude for errors, and approve every edit as a diff. It stays off until you open it and uses your own Claude account. Veyra itself has no telemetry.

**Can I make video calls in Veyra?**
Yes. Veyra Connect (0.14.1 and later) gives you rooms with video, voice, screen sharing, chat and live code, for up to 50 people. Everyone needs a free Veyra account. See [veyraeditor.com/connect](https://veyraeditor.com/connect).

**Which languages does it support?**
Syntax highlighting for 80+ languages, and full IntelliSense for JavaScript, TypeScript, HTML, CSS, Tailwind, Vue, Svelte and Python.

**How do I move from VS Code?**
Your shortcuts already work. See [moving from VS Code](https://veyraeditor.com/blog/moving-from-vs-code).

---

## 🛠 Build from source

**Prerequisites:** [Node.js 22+](https://nodejs.org), [Rust (stable)](https://rustup.rs), Git, and the [Tauri system dependencies](https://tauri.app/start/prerequisites/) for your OS: WebView2 (preinstalled on Windows 11), Xcode Command Line Tools on macOS, WebKitGTK 4.1 on Linux.

```bash
git clone https://github.com/fcopensource/veyraeditor.git
cd veyraeditor
npm ci
npm run tauri dev       # the desktop app with native filesystem, Git and terminal
```

The first Rust build compiles about 450 crates and takes a few minutes; after that, launches take seconds. `npm run dev` starts only the web UI, so native features won't work there.

> [!TIP]
> If the first build runs out of memory (common with 8–16 GB of RAM), compile one crate at a time:
> `CARGO_BUILD_JOBS=1 npm run tauri dev` (PowerShell: `$env:CARGO_BUILD_JOBS=1; npm run tauri dev`).

**Production installers** for your own OS: `npm run tauri build` (output in `src-tauri/target/release/bundle/`). Official multi-platform releases are built by GitHub Actions: see **[docs/RELEASING.md](docs/RELEASING.md)**.

---

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph UI["React + TypeScript UI"]
      Monaco[Monaco Editor]
      Explorer[Explorer & Search]
      SCM[Source Control]
      Term[xterm.js Terminal]
      Built[Built-in extensions]
      Health[Health Monitor]
    end

    UI -->|Tauri IPC| Rust[Rust backend]
    Rust --> FS[Scoped filesystem<br/>atomic saves]
    Rust --> Git[git / gh CLI]
    Rust --> PTY[Native PTY<br/>PowerShell · zsh · bash]
    Rust --> Tools[Language servers<br/>debugpy]
    Rust --> Live[Live Server]
    Rust --> Updater[Signed updater]
    Updater --> Releases[(GitHub Releases)]
```

**Stack:** Tauri 2 · Rust · React 19 · TypeScript · Monaco · xterm.js · portable-pty · Vite · Playwright

```text
veyraeditor/
├── src/                     React UI
│   ├── App.tsx              Workbench: explorer, tabs, editor, panels, status bar
│   ├── CommandPalette.tsx   Search Everywhere, Recent Files, commands, symbols
│   ├── features/            Built-in extensions: Error Lens, Auto Rename Tag, Path & npm IntelliSense
│   ├── TodoPanel.tsx        The TODO window
│   ├── ExtensionsPanel.tsx  Marketplace and built-in tools   (lsp/: language clients)
│   ├── DebugPanel.tsx       Run and Debug   (debug/: DAP client, breakpoints)
│   ├── SourceControl.tsx    Git panel
│   ├── Terminal.tsx         xterm.js terminal sessions
│   ├── connect/             Veyra Connect: rooms, video tiles, chat, live code
│   └── claude/              The Claude Code panel
├── src-tauri/src/           Rust backend
│   ├── lib.rs               Filesystem, search, Git, terminal, menus
│   ├── lsp.rs · dap.rs      Language servers and the Python debugger
│   ├── live_server.rs       Live Server: static server, file watching, live reload
│   ├── account.rs           Optional veyraeditor.com sign-in
│   ├── connect.rs           Veyra Connect: room passes, recordings and screenshots
│   ├── claude.rs            The optional Claude Code panel (runs the claude CLI)
│   └── health.rs            Native health checks
├── extensions/              The Veyra team's VS Code extensions
├── website/                 veyraeditor.com (Next.js)
├── .github/workflows/       Checks, releases and extension publishing
└── tests/                   Playwright UI tests (mocked native IPC)
```

---

## 🧪 Testing

```bash
npm run build                       # type-check + production frontend build
npx playwright install chromium     # once
npx playwright test                 # UI regression suite
cd src-tauri && cargo test --lib    # native unit tests
```

The Playwright suite drives the real UI against mocked native IPC: editing, saving, the explorer, search, Git, the built-in extensions, Search Everywhere and the TODO window. Rust tests cover path-traversal and symlink protection, save conflicts, search rules and Git safety. Every extension is also tested inside real VS Code on each change.

---

## 🔐 Privacy & security

- **Local first:** no telemetry. The Claude Code panel and Veyra Connect only go online when you open them. File operations are scoped to the folder you open, and symbolic links that escape the workspace are rejected.
- **Safe writes:** atomic saves; Veyra refuses to overwrite a file that changed on disk and keeps your edits.
- **Signed updates:** every update is verified against the public key built into the app before it's installed.
- **Terminal:** shells run with your normal user permissions. Only run commands you trust.

Found a security issue? See [veyraeditor.com/security](https://veyraeditor.com/security).

---

## 🗺 Roadmap

**Shipped**
- [x] Monaco editor, explorer, tabs, workspace search, command palette
- [x] Search Everywhere, Recent Files, Recent Projects and a TODO window
- [x] Real multi-session terminal (PowerShell / zsh / bash)
- [x] Full Git workflow: gutter markers, diffs, staging, commits, branches, sync, stash, graph
- [x] Language servers: TypeScript, ESLint, Prettier, Tailwind, Emmet, Svelte, Vue, Python
- [x] Python debugger: breakpoints, stepping, variables, watch, Debug Console
- [x] Built-in Error Lens, Auto Rename Tag, Path & npm IntelliSense, Todo Tree, Git Graph, Live Server
- [x] Windows, macOS and Linux installers with signed auto-updates, and the Microsoft Store
- [x] Veyra Connect: video, voice, screen sharing, chat and live code
- [x] Optional Claude Code panel, Zen mode, editor zoom and Markdown preview
- [x] Signed and notarized macOS builds

**Next**
- [ ] Node.js / TypeScript debugging
- [ ] Rust, Go and C/C++ language servers
- [ ] More of the Veyra team's extensions built in
- [ ] Code-signed Windows builds outside the Microsoft Store

---

## 🤝 Contributing

Contributions are welcome: fork the repository, create a focused branch, run the relevant tests and open a pull request with a clear explanation. Screenshots help a lot for UI changes; regression tests are especially valuable for filesystem behaviour. Please never commit credentials, signing keys, private data, dependency folders or build artifacts.

## 💼 Need something built?

Veyra is made by **[FlightCoders](https://veyraeditor.com/flightcoders)**. We build VS Code and JetBrains extensions, desktop apps, browser extensions, web apps and Salesforce solutions. **[Tell us about your project →](https://veyraeditor.com/flightcoders#start)**

## 📄 License

Veyra Studio is released under the [MIT License](LICENSE). Copyright © 2026 Vikram Singh.

<div align="center">

---

**Your code. Your machine. Nothing else.**

If Veyra is useful to you, please give the repository a ⭐: it helps other developers find it.

[Back to top](#veyra-studio)

</div>
