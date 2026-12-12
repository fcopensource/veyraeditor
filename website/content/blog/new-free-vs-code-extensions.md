---
title: Six free VS Code extensions from Veyra
description: An API client, MCP server manager, Docker dashboard, .env guard, MongoDB query lens and npm IntelliSense: what each does, how to set it up and its settings.
date: 2026-10-21
updated: 2026-12-12
category: Product
readingTime: 8
keywords: free VS Code extensions, VS Code API client, Postman alternative, MCP server VS Code, Docker VS Code extension, dotenv VS Code, MongoDB VS Code extension, npm IntelliSense
---

[Veyra Studio](/) is our code editor, but plenty of developers live in VS Code. So we've been building the tools we wanted there too. Each one does one job. They're all free and MIT licensed, with no account and no telemetry, and they need VS Code 1.85 or newer.

Here is what each one does, how to start, and the settings worth knowing.

## How to install any of them

1. In VS Code, open the Extensions view (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>, or <kbd>⌘</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd> on a Mac).
2. Search for the extension's name, for example **Veyra API Client**. The publisher is **flightcoders**.
3. Click **Install**. There's nothing to sign in to.

## Veyra API Client

**Test any API without leaving VS Code.** It's for developers who want a Postman-style client that their team shares through git.

**Getting started:** run **Veyra API: New Request**, pick a method, type a URL and press <kbd>Ctrl</kbd>+<kbd>Enter</kbd>. The response opens beside the request with its status, time and size, and pretty-printed JSON.

What it handles:

- REST and GraphQL, with JSON, text, XML, form and multipart bodies, and Bearer, Basic or API key auth.
- **Collections** saved as plain JSON in `.veyra-api/collections/`, so you can commit them and review changes in pull requests.
- **Environments** such as Development, Staging and Production, used as `{{baseUrl}}` or `{{token}}`. Values you mark **Private** go only into `environments.local.json`, which is git-ignored automatically.
- **Import** from cURL and Postman (v2.0 or v2.1), **export** to Postman, and copy any request as cURL, JavaScript `fetch` or Python `requests`.

**Settings:** `veyraApi.timeout` (30 seconds by default), `veyraApi.followRedirects`, `veyraApi.historyLimit` (100) and `veyraApi.responseLayout`.

Requests go straight from your computer to the API you call, never through a Veyra server. [Learn more →](/api-client)

## Veyra MCP Studio

**Your MCP servers, all in one place.** MCP servers give AI assistants like Claude, Copilot and Cursor new abilities, and each app keeps them in its own JSON file. MCP Studio shows every server from VS Code, Claude Code, Claude Desktop, Cursor and Windsurf in one sidebar.

**Getting started:**

1. Click the **MCP Studio** icon in the Activity Bar to see each AI app and its servers.
2. Click **＋**, pick a server from the catalog of 20 (such as Filesystem, GitHub or Microsoft Learn), tick the apps that should get it and click **Add server**.
3. Click **▶** next to a server to check that it starts, or **Inspect** to try its tools.
4. Restart the AI app so it loads the new server. VS Code picks up changes by itself.

**Troubleshooting:** when a server won't start, MCP Studio says why in plain words, for example that `uvx` isn't installed, the package name is wrong, or a variable like `${env:GITHUB_TOKEN}` isn't set. To run `npx` servers you need Node.js; for `uvx` servers, uv.

Starting a server runs its command on your computer, so only add servers you trust. In Restricted Mode, servers are listed but not started. [Learn more →](/mcp-studio)

## Veyra Container Studio for Docker

**Docker in VS Code, made easy.** For anyone running containers or Compose projects while they code.

**Getting started:**

1. Install and start Docker Desktop (Windows, macOS) or Docker Engine (Linux).
2. Click the **Docker** icon in the Activity Bar. Containers, images, volumes and networks appear and stay up to date.
3. Open a `compose.yaml` and click **▶ Compose Up** above it, or open a `Dockerfile` and click **▶ Build and Run**.
4. Click **≡** next to a container for its logs, or the terminal icon for a shell inside it.

Logs can be filtered, with each Compose service in its own colour and a *Problems only* switch. The **Dashboard** shows live CPU and memory per container and how much disk Docker uses, and cleans up stopped containers, unused images and build cache after asking first. Named volumes are never deleted by cleanup.

**Settings:** `veyraDocker.command` (if `docker` isn't on your PATH), `veyraDocker.logs.lines` (500), `veyraDocker.dockerfile.checks`, `veyraDocker.codeLens` and `veyraDocker.statusBar`. It needs Docker with Compose v2. [Learn more →](/docker)

## Veyra Env

**Never ship a missing or leaked env variable again.** There's nothing to set up: open a project with a `.env` file and it starts working.

- Code that reads a variable no `.env` file sets is underlined. Press <kbd>Ctrl</kbd>+<kbd>.</kbd> to add it.
- Autocomplete, hover and Go to Definition work for `process.env`, `import.meta.env`, `os.getenv` and the equivalents in Go, Ruby, PHP, Rust, Java, Kotlin and C#.
- Secrets show as dots until you put the cursor on their line, so you can share your screen safely. The file on disk is unchanged.
- You're warned when an env file isn't in `.gitignore`, or is already committed, with one-click fixes.
- **Update .env.example** adds missing names, never values.
- **Env: Compare Env Files** shows `.env`, `.env.local`, `.env.production` and others side by side, marking missing, different and empty values.

**Settings:** `veyraEnv.hideValues` (`secrets`, `all` or `off`), `veyraEnv.missingVariables`, `veyraEnv.ignore` for names set elsewhere, and `veyraEnv.gitignoreCheck`. The git checks need git on your PATH. [Learn more →](/env), or read [how to keep .env files out of git](/blog/keep-env-files-out-of-git).

## Veyra Query Lens for MongoDB

**See how every MongoDB query performs, right above your code.** Query Lens runs `explain()` for the queries in your Node.js driver, Mongoose and PyMongo or Motor code, against your development database.

**Getting started:**

1. Have a development database running: local, Docker or Atlas.
2. Open your project. If `.env` has a local `MONGODB_URI`, it connects by itself. Otherwise run **MongoDB Lens: Connect to MongoDB…**.
3. Open a file with queries. Each gets a lens showing documents read versus returned, time and whether an index is used.
4. Click a flagged lens to see the suggested index, and create it in one click.

**Index Doctor** lists missing indexes and ones nothing uses, and **Check Schema Against Data** compares your Mongoose schemas with real documents.

It's safe by design: only `explain()` and statistics are run, with a 3-second limit (`veyraMongo.maxTimeMS`). Indexes are created only when you confirm, and `veyraMongo.readOnly` turns that off entirely. On databases that aren't on your computer, queries are checked only when you click. [Learn more →](/mongodb), or read [how to find slow MongoDB queries](/blog/find-slow-mongodb-queries).

## Veyra npm IntelliSense

**Every package, one keystroke away.** For JavaScript and TypeScript projects, including Vue, Svelte and Astro files.

- Type inside an `import` or `require()` and pick from your packages, each shown with its version and dependency type. Subpaths like `next/navigation` come from the package's own exports.
- Imports that aren't installed or aren't in `package.json` are flagged, with a quick fix that uses your package manager: npm, pnpm, yarn or bun.
- **Veyra npm: Find Unused Dependencies** lists what nothing imports and removes the ones you tick.

**Settings:** `veyraNpm.checkImports`, `veyraNpm.nodeProtocol`, `veyraNpm.importStyle`, `veyraNpm.ignore` for your own aliases, and `veyraNpm.latestVersion`. That last one is the only network request; turn it off to stay fully offline.

If you also keep the older npm Intellisense extension, you'll see package names twice, so you may want to disable one. [Learn more →](/npm-intellisense)

## And two more

- **[Veyra Live Server](/live-server)** reloads the browser as you save, with CSS applied without a reload. See [live reload with Veyra Live Server](/blog/live-reload-with-veyra-live-server).
- **[Veyra Port Manager](/port-manager)** shows every port in use and frees a busy one in a click. See [how to fix "port already in use"](/blog/fix-port-already-in-use).

See them all on the [Extensions page](/extensions). Found a bug or want a feature? [Open an issue on GitHub](https://github.com/fcopensource/veyraeditor/issues).
