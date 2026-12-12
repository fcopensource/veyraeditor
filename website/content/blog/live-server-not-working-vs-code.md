---
title: Live Server not working in VS Code? 10 problems and how to fix them
description: Live Server won't start, the page won't reload, CSS is stale or Go Live is missing? Each symptom, its cause and the exact setting or command that fixes it.
date: 2026-11-14
updated: 2026-12-12
category: Guides
readingTime: 9
keywords: live server not working, live server not reloading, open with live server missing, live server port 5500, go live button missing, live server wsl, live server https, live server css not updating, vs code live server alternative
---

Live Server is how many people learn web development: click **Go Live**, and the browser reloads every time you
save. When it stops working, the cause is almost always one of the ten problems below. Each section starts with
what you see, explains why it happens and then gives the fix.

The setting names in this guide are for the classic **Live Server** extension by Ritwick Dey (they all start with
`liveServer.settings.`). If you use [Veyra Live Server](/blog/live-reload-with-veyra-live-server) instead, the ideas
are the same but the settings start with `veyraLiveServer.`.

## Before you start: read the error

Most problems announce themselves. Open **View → Output**, pick the Live Server entry in the dropdown on the right
of the panel, and read the last lines. Also check the notification in the bottom-right corner when you click
**Go Live**. A message about a port, a folder or a browser points straight to one of the sections below.

To change a setting, open **File → Preferences → Settings** (<kbd>Ctrl</kbd>+<kbd>,</kbd>), search for
"live server", or click the **Open Settings (JSON)** icon and paste the lines shown here.

## 1. The Go Live button or "Open with Live Server" is missing

**Cause:** the extension isn't active, the status bar item is hidden, or you opened a single file instead of a
folder.

**Fix:**

1. Open the **Extensions** view (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>) and check that Live Server is
   installed and enabled, not disabled for this workspace.
2. Use **File → Open Folder…** and open the folder that contains your `index.html`. Live Server works on a
   folder; with a lone file open, the button may not appear.
3. Right-click an empty part of the status bar and make sure the Live Server item is ticked.
4. If you're connected to WSL, SSH or a container, the extension must be installed **on that side** too. In the
   Extensions view it shows an **Install in WSL** (or SSH, or container) button.
5. Run **Developer: Reload Window** from the Command Palette (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).

## 2. The page doesn't reload when you save

**Cause:** the file wasn't saved, the page wasn't loaded from the server, or the reload script couldn't be added.

**Fix:**

- **Save the file.** Reloads happen on save. With Auto Save off nothing changes until you press
  <kbd>Ctrl</kbd>+<kbd>S</kbd>. Turn on **File → Auto Save** if you prefer.
- **Check the address bar.** It must show the server, like `http://127.0.0.1:5500/index.html`. A `file:///`
  address means you opened the file from disk, and nothing will ever reload it.
- **Give the page a `<body>` tag.** The classic extension injects its reload script into the body. A fragment
  without one loads but never reloads. Add a proper `<!doctype html>`, `<head>` and `<body>`.
- **Check the ignore list.** By default `liveServer.settings.ignoreFiles` contains `**/*.scss`, `**/*.sass` and
  `**/*.ts`, so saving source files that need compiling does nothing. Saving the compiled `.css` or `.js` reloads.

## 3. Port 5500 is already in use

**Cause:** another Live Server window, a dev server or some other program holds port 5500.

**Fix:** close the other VS Code window, or move Live Server to another port:

```json
"liveServer.settings.port": 5501
```

`0` picks a random free port. To find what's holding the port, on Windows run:

```bash
netstat -ano | findstr :5500
taskkill /PID 12345 /F
```

Replace `12345` with the number in the last column. On macOS and Linux:

```bash
lsof -i :5500
kill 12345
```

Our guide to [fixing "port already in use"](/blog/fix-port-already-in-use) covers this in more depth.

## 4. A blank page, "Cannot GET /" or a 404

**Cause:** the server is running, but not where your files are. This usually happens when the site lives in a
subfolder such as `public`, `src` or `dist`, or the folder has no `index.html`.

**Fix:** tell Live Server which folder to serve, relative to the workspace:

```json
"liveServer.settings.root": "/public"
```

Then stop and start the server again. Also check that the file is named `index.html` (not `Index.html` or
`index.htm.html`), and that links use paths relative to the served folder. A page that loads but stays white
usually has a JavaScript error: press <kbd>F12</kbd> and read the **Console** tab.

## 5. CSS or JavaScript changes don't show up

**Cause:** the browser is using a cached copy, the style lives somewhere live reload can't swap, or you're editing
a different file from the one the page loads.

**Fix:**

1. Do a hard reload: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd> (<kbd>⌘</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd> on
   macOS).
2. In DevTools, open the **Network** tab and tick **Disable cache**. It applies while DevTools is open.
3. Open the **Network** tab, reload, and click your stylesheet. Check that its address is the file you're editing.
   A typo in `<link href="...">` gives a 404 here.
4. If CSS changes are applied but look wrong, or you'd rather always reload the whole page, set:

```json
"liveServer.settings.fullReload": true
```

5. If saves trigger a reload before a build tool has finished writing, raise the delay (milliseconds, default `100`):

```json
"liveServer.settings.wait": 500
```

## 6. The wrong folder in a multi-root workspace

**Cause:** with several folders in one workspace, Live Server has to pick one as the server root.

**Fix:** set the entry folder by its name in the workspace:

```json
"liveServer.settings.multiRootWorkspaceName": "website"
```

Combine it with `root` if the site sits
in a subfolder of that workspace folder.

## 7. It doesn't work in WSL, SSH, containers or Codespaces

**Cause:** the server runs on the remote machine, so `127.0.0.1:5500` in your local browser points at your own
computer, not the remote one.

**Fix:**

1. Install the extension on the remote side (see section 1).
2. Open the **Ports** tab in the bottom panel, next to **Terminal**. VS Code usually forwards the port automatically; if
   5500 isn't listed, click **Forward a Port** and enter `5500`.
3. Open the **forwarded address** shown in the Ports view, which may use a different local port.
4. In WSL, keep your project inside the Linux file system (for example `~/projects`), not under `/mnt/c/`. File
   change events from Windows drives are unreliable there, which is a common reason reloads don't fire.

## 8. You need HTTPS

**Cause:** some browser features only run in a secure context.

**First, check you really need it.** Browsers treat `http://localhost` and `http://127.0.0.1` as secure, so the
camera, service workers and the clipboard API already work there. You only need HTTPS when you open the page from
another device or need a real certificate.

**Fix:** create a trusted local certificate with [mkcert](https://github.com/FiloSottile/mkcert):

```bash
mkcert -install
mkcert localhost 127.0.0.1
```

This creates `localhost+1.pem` and `localhost+1-key.pem`. Point Live Server at them with full paths:

```json
"liveServer.settings.https": {
  "enable": true,
  "cert": "C:/certs/localhost+1.pem",
  "key": "C:/certs/localhost+1-key.pem",
  "passphrase": ""
}
```

Restart the server and open `https://127.0.0.1:5500`.

## 9. Your phone can't connect, or the firewall blocks it

**Cause:** the server only listens on your own computer, or the firewall blocks incoming connections.

**Fix:**

1. Make the server listen on your network address:

```json
"liveServer.settings.useLocalIp": true
```

2. Find your computer's address (`ipconfig` on Windows, `ipconfig getifaddr en0` on macOS) and open
   `http://192.168.1.20:5500` (with your address) on the phone. Both devices must be on the same Wi-Fi.
3. On Windows, allow the port for private networks. In an administrator terminal:

```bash
netsh advfirewall firewall add rule name="Live Server 5500" dir=in action=allow protocol=TCP localport=5500
```

Only do this on networks you trust: anyone on the network can then open the folder you're serving.

## 10. The browser doesn't open, or the wrong one opens

**Cause:** Live Server opens your system's default browser, which may not be the one you want, or it can't find
the browser you named.

**Fix:** pick a browser explicitly:

```json
"liveServer.settings.CustomBrowser": "chrome"
```

Valid values include `chrome`, `chrome:PrivateMode`, `firefox`, `firefox:PrivateMode` and `microsoft-edge`. If you
prefer to open the page yourself, stop it from opening a browser at all:

```json
"liveServer.settings.NoBrowser": true
```

Then visit `http://127.0.0.1:5500` by hand.

## Still stuck? Try a maintained alternative

The classic Live Server extension hasn't been updated in years, so some issues will never be fixed. Maintained
options:

- **[Veyra Live Server](/live-server)**: free, with the same **Go Live** button and shortcuts, CSS applied without
  a reload, remote development support and a fallback port when 5500 is busy. Our
  [setup guide](/blog/live-reload-with-veyra-live-server) walks through it. It's also built into
  [Veyra Studio](/download).
- **Live Preview** by Microsoft: a preview inside VS Code.
- **Five Server**: an alternative with extras such as PHP support.

If your page calls an API on another port and the browser blocks it, that's a CORS problem rather than a Live
Server one: see [how to fix CORS errors](/blog/fix-cors-errors).
