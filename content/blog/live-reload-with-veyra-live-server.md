---
title: Live reload: see every HTML, CSS and JS save instantly
description: Set up Veyra Live Server in VS Code or Veyra: install it, go live, tune every setting, test on your phone, proxy an API and keep CSS updates reload-free.
date: 2026-10-17
updated: 2026-12-12
category: Guides
readingTime: 8
keywords: live server, live reload, Live Server VS Code, auto refresh browser on save, CSS hot reload, local web server, Veyra Live Server, test website on phone, api proxy live server
---

When you build a web page, the loop is always the same: edit, save, switch to the browser, refresh. Live reload
removes the last two steps. Save the file and the browser updates on its own, so you can keep your eyes on the
result.

This guide shows how to set up [Veyra Live Server](/live-server), a free live reload extension for VS Code that's
also built into [Veyra Studio](/download), and how to use every setting it has. If something isn't working, jump
to our [Live Server troubleshooting guide](/blog/live-server-not-working-vs-code).

## How live reload works

A live reload tool does two jobs:

1. **It serves your folder over HTTP**, at an address like `http://127.0.0.1:5500`. A real server matters:
   browsers restrict pages opened straight from disk (`file://`), so JavaScript modules and `fetch()` often fail
   there.
2. **It watches your files** and tells every open tab to update, through a small script it adds to each HTML page
   it sends.

In Veyra Live Server, the script keeps a connection open to the server. When files change, the server waits until
changes have been quiet for about a tenth of a second, so a "save all" or a build that writes many files causes one
update, not a dozen. Then it decides what kind of update to send:

| You change | What happens |
|---|---|
| Only CSS files | The changed stylesheets are swapped in place, **without** a reload |
| HTML, JavaScript, images or anything else | The page reloads |

The CSS row saves the most time: scroll position, open menus and text typed into a form all stay where they were.
And when a full reload does happen, the page comes back at the same scroll position, so you don't have to scroll
down to what you were working on again.

Every response is sent with `Cache-Control: no-store`, so the browser never shows you a stale copy of a file.

## Install it

**In VS Code** (version 1.85 or newer):

1. Open **Extensions** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>).
2. Search for **Veyra Live Server** and click **Install**.

Or from a terminal:

```bash
code --install-extension flightcoders.veyra-live-server
```

Working offline? Download the `.vsix` from the [Live Server page](/live-server), then in Extensions click
**…** → **Install from VSIX…**.

**In Veyra Studio** there's nothing to install. Live Server is built in, written in Rust, with no Node.js needed.

## Start and stop the server

1. Open your project folder with **File → Open Folder…**.
2. Start the server in any of these ways:
   - Click **Go Live** in the status bar.
   - Right-click an HTML file in the Explorer, or inside an HTML editor, and choose **Open with Live Server**.
   - Click the Live Server button on the title bar of an HTML editor tab.
   - Press <kbd>Alt</kbd>+<kbd>L</kbd> then <kbd>Alt</kbd>+<kbd>O</kbd> (<kbd>⌘</kbd>+<kbd>L</kbd>
     <kbd>⌘</kbd>+<kbd>O</kbd> on macOS).
3. Your browser opens the page. If you started from an HTML file, that file opens; otherwise the folder's
   `index.html`. Folders without one show a clean list of their files.

While it runs, the status bar shows the port. Click it for a menu with **Open in Browser**, **Copy Address**,
**Browser Console**, **Share on Your Network**, **Restart** and **Stop**.

To stop, choose **Stop** from that menu or press <kbd>Alt</kbd>+<kbd>L</kbd> then <kbd>Alt</kbd>+<kbd>C</kbd>
(<kbd>⌘</kbd>+<kbd>L</kbd> <kbd>⌘</kbd>+<kbd>C</kbd> on macOS). The shortcuts are the same as the classic Live Server
extension, so your fingers already know them.

All commands are also in the Command Palette under **Veyra Live Server:**. The ones that only make sense while the
server runs, such as **Copy Address** and **Restart Live Server**, appear only then.

## Settings

Open **Settings** (<kbd>Ctrl</kbd>+<kbd>,</kbd>) and search for "Veyra Live Server", or add these to
`settings.json`. Changing any of them restarts Live Server, so they take effect right away.

| Setting | Default | What it does |
|---|---|---|
| `veyraLiveServer.port` | `5500` | Port to serve on. If it's busy, the next free port is used. `0` picks any free port. |
| `veyraLiveServer.root` | `""` | Subfolder to serve, such as `/public` or `/dist`. Empty serves the whole workspace folder. |
| `veyraLiveServer.openBrowser` | `true` | Open the page in your default browser when the server starts. |
| `veyraLiveServer.browserConsole` | `true` | Show the page's console messages and errors in VS Code. |
| `veyraLiveServer.shareOnNetwork` | `false` | Also serve on your local network, for phones and tablets. |
| `veyraLiveServer.proxy` | `{}` | Forward paths to another server. |
| `veyraLiveServer.spa` | `false` | Single-page apps: paths that aren't files get the root `index.html`. |
| `veyraLiveServer.ignore` | `[]` | Patterns whose changes don't reload the page. |

A typical project setup, saved in `.vscode/settings.json` so it travels with the repository:

```json
{
  "veyraLiveServer.root": "/public",
  "veyraLiveServer.ignore": ["**/*.log", "drafts/**"]
}
```

When port 5500 is busy, Live Server tries the next ports and tells you which one it picked, so starting never fails
just because another server is running.

## Common workflows

### Plain HTML, CSS and JavaScript

No settings needed. Link styles with `<link rel="stylesheet" href="...">`: those are the stylesheets that can be
swapped without a reload. Styles in `<style>` blocks or pulled in with `@import` can't be swapped, so a change to
them reloads the page instead.

### A build step that writes to `dist`

Set `veyraLiveServer.root` to `/dist`. Only changes **inside the served folder** reload the page, so editing your
sources in `src` does nothing until the build writes its output, and then the page updates once. `.git` and
`node_modules` are always ignored; add anything else that changes often, like logs, to `veyraLiveServer.ignore`.

### Calling a local API

If your page calls a backend on another port, the browser may block it with a CORS error. Forward the path through
Live Server instead:

```json
"veyraLiveServer.proxy": { "/api": "http://localhost:3000" }
```

Now `fetch("/api/users")` goes to `http://localhost:3000/api/users`, from the same origin as your page. Any HTTP
method works, and request bodies are streamed. More on the underlying problem in
[how to fix CORS errors](/blog/fix-cors-errors).

### A single-page app

With React Router, Vue Router or similar, reloading `/about` normally gives a 404 because there's no `about` file.
Turn on `veyraLiveServer.spa` and those paths get your root `index.html`.

### Testing on your phone

1. Click the port in the status bar → **Share on Your Network…**. The first time, Live Server asks you to confirm.
2. Open the address it shows, like `http://192.168.1.20:5500/`, on a phone on the same Wi-Fi.
3. The phone reloads with every save too.

If the phone can't connect, allow VS Code through your computer's firewall for private networks. While sharing is
on, anyone on the network can open the served folder, so use it on networks you trust.

### Reading console errors without DevTools

With `veyraLiveServer.browserConsole` on, `console.log`, warnings, errors and unhandled promise rejections from the
page appear in the **Veyra Live Server: Browser Console** output, and the status bar shows an error count. This
includes your phone's messages when you're sharing on the network, which makes mobile bugs much easier to find.

## Multi-root workspaces

Live Server runs one server at a time, and it serves the workspace folder that contains the file you start it from.
Right-click an HTML file in the `website` folder and that folder is served; start it from a file in another folder
and Live Server switches over. Clicking **Go Live** in the status bar serves the folder of the file you have open, or the first folder in the workspace when no file is open.

`veyraLiveServer.root` is read per workspace folder, so each folder can name its own subfolder in its own
`.vscode/settings.json`.

## Remote development

With Remote SSH, WSL, Dev Containers or GitHub Codespaces, the server runs on the remote machine. **Go Live** and
**Copy Address** use VS Code's port forwarding, so the page opens in your local browser without any extra setup.

## Safe by default

- **Only your computer can connect.** The server listens on `127.0.0.1` unless you turn on network sharing.
- **Only your folder is served.** Requests that try to leave it (`../`, encoded slashes, symbolic links pointing
  outside) get a 404.
- **Works in Restricted Mode.** It only reads and serves files and never runs code from your workspace.
- No telemetry, no accounts and no runtime dependencies.

## Veyra Studio and VS Code

Both editions share the same live reload script and follow the same rules, so a project behaves the same in either
editor. The browser console, network sharing, API proxy and single-page app mode are in the VS Code edition first.

## When you outgrow it

Live Server is ideal for static sites, prototypes and learning. Once you move to a framework such as Vite, Next.js
or Astro, use its own dev server, which already includes hot reload. If one of them complains that its port is in
use, [here's how to free it](/blog/fix-port-already-in-use).
