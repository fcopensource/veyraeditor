---
title: VS Code using too much memory? A lightweight VS Code alternative
description: Why VS Code uses so much RAM, how Veyra's Rust and Tauri design keeps installers small and memory low, its trade-offs, and how to compare the two yourself.
date: 2026-11-07
category: Engineering
readingTime: 9
keywords: VS Code alternative, lightweight VS Code alternative, VS Code memory usage, VS Code uses too much RAM, low memory code editor, Veyra, Tauri, Rust code editor
updated: 2026-12-12
---

If you have ever opened Task Manager and found your code editor near the top of the memory list, you are not alone. "VS Code using too much memory" is one of the most common complaints about the world's most popular editor, and it gets worse on laptops with 8 GB of RAM, when several projects are open at once, or when a browser full of documentation tabs is competing for the same memory.

**Veyra** is a free, lightweight VS Code alternative built for exactly that situation. It keeps what makes VS Code pleasant to use (the same Monaco editor, the same shortcuts, a command palette, Git and a terminal) and changes what sits underneath.

## Why VS Code uses so much memory

VS Code is built on **Electron**. Electron apps ship their own copy of the **Chromium** browser engine and the **Node.js** runtime, and they run as several cooperating processes:

- a **main process** that manages windows and the app,
- a **renderer** for each window (a full Chromium page),
- a **GPU process** and other Chromium helper processes,
- an **extension host**, a separate Node.js process where every extension runs,
- and extra processes for language servers, file watching and search.

That design is a big part of why VS Code is so flexible: any extension can run almost any code. The cost is memory, and download size. Every window carries a browser engine and a JavaScript runtime, every extension and language server adds more on top, and the app ships its own browser, often 100 MB or more before any of the editor's own code.

## How Veyra is built

Veyra has two halves:

| Half | Built with | Responsible for |
|---|---|---|
| **Interface** | React and the Monaco editor | Everything you see: editor, tabs and panels |
| **Core** | Rust | Files, search, Git, the terminal, language servers, secrets, updates |

The two halves talk through **Tauri**, an open-source framework for building desktop apps with a web interface and a Rust core.

## How Veyra stays light

Three choices keep it light:

1. **No bundled browser.** Instead of shipping its own Chromium, Tauri uses the web view your operating system already provides: Microsoft Edge WebView2 on Windows (preinstalled on Windows 10 and 11), WKWebView (the engine behind Safari) on macOS, and WebKitGTK on Linux.
2. **A small Rust core.** Files, Git, search, the terminal and the language tools are handled by compiled Rust code. The core compiles to a single native binary with no separate runtime to ship.
3. **No extension host.** The tools most developers install extensions for (TypeScript, ESLint, Prettier, Tailwind CSS, Emmet, Python) are one-click installs inside Veyra, and they start only for the languages you actually open.

The result is installers of 7–11 MB on Windows, macOS and Linux `.deb`/`.rpm`, against about 100 MB for VS Code. It also means quick start-up, with no bundled browser to boot, and small updates that install in seconds. Most of all, it leaves more memory for the things that actually need it: your browser, your dev server, Docker and the app you're building.

## Safety in the Rust core

Moving work into Rust also means less bundled code to patch, and it's where we can be most careful:

- **A narrow set of commands.** Anything sensitive (file access, processes and network calls) goes through an explicit list of commands in the core, not the interface.
- **Workspace path checks.** The core refuses paths, including symbolic links, that point outside your open workspace.
- **Atomic saves.** Files are written to a temporary file and then swapped into place, so a crash mid-save can't corrupt a file.
- **A strict Content Security Policy.** The interface runs no inline or remote scripts, and its only network access is to the extension marketplace.
- **Tidy background processes.** Git and the language servers start without console windows and are cleaned up when you close a project.

## Compare them yourself

Memory use depends on your project, your extensions and your operating system, so the most honest benchmark is the one you run on your own machine. It takes about five minutes:

1. **Install Veyra** from the [download page](/download). Keep VS Code installed.
2. **Open the same project folder** in both editors, with the same files open.
3. **Wait a minute**, so both have finished starting their language tools.
4. **Check memory:**
   - On **Windows**, open Task Manager (`Ctrl+Shift+Esc`). Expand **Visual Studio Code** and **Veyra Studio** under Apps, and add up the Memory column for each.
   - On **macOS**, open Activity Monitor, go to the Memory tab and search for "Code" and then "Veyra". Remember that VS Code shows up as several "Code Helper" processes.
5. **Use both for an hour** of normal work and check again.

Count every process that belongs to each editor. For Veyra, that includes the "WebView2" (Windows) or "WebContent" (macOS) processes it starts. For VS Code, it includes all of its "Code Helper" processes.

## What you keep when you switch

Moving from VS Code to Veyra is mostly painless, because so much is shared:

- **The same editor:** Monaco, with multi-cursor editing, IntelliSense, code folding and the minimap.
- **The same shortcuts:** `Ctrl+P` to open a file, `Ctrl+Shift+P` for commands, `Ctrl+B` for the sidebar and ``Ctrl+` `` for the terminal.
- **Git built in:** stage, commit, branch, stash and view diffs and the commit graph.
- **A real terminal:** PowerShell, zsh or bash, with several sessions side by side.
- **No AI, no telemetry:** a pure code editor that doesn't run background AI services, which is part of why it stays light. Use any CLI tool you like in its terminal.

Our step-by-step guide, [Moving from VS Code to Veyra in ten minutes](/blog/moving-from-vs-code), walks through the switch.

## The trade-offs

Lighter has costs, and we would rather you know them up front:

1. **VS Code extensions that run their own code don't work in Veyra yet.** They expect Electron's Node.js environment. Themes and snippets from Open VSX do work, and the most popular language tools are built in. An extension host is on our [roadmap](/roadmap), built in a way that keeps Veyra small for everyone who doesn't need it.
2. **Different engines per platform.** The interface runs on Chromium-based WebView2 on Windows but WebKit on macOS and Linux. We test on all three, and occasionally have to work around an engine difference.
3. **Linux needs WebKitGTK.** Veyra needs WebKitGTK 4.1 and glibc 2.35 or newer. Most desktop distributions have them, but minimal installs may need a package. The self-contained **AppImage** bundles more of what it needs, which is why it's larger (about 83 MB) than the `.deb` and `.rpm` packages.
4. **Node.js is optional, not bundled.** Veyra uses the Node.js on your computer only for the optional web language tools, so users who don't need them don't pay for them.
5. **The debugger covers Python today**, with Node.js next.
6. **Language servers still use memory.** The TypeScript language server, for example, needs about the same memory whichever editor starts it. Veyra saves memory in the editor itself, not in the tools you choose to run.

If your work depends on a particular VS Code extension, keep VS Code for that project and use Veyra for the rest. Plenty of developers do.

## Try it

Veyra is free and open source for Windows, macOS and Linux. [Download Veyra](/download), open your project and see the difference in Task Manager for yourself. You can also compare features side by side on our [VS Code alternative](/vs-code-alternative) page.
