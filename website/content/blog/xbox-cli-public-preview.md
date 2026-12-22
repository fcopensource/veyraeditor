---
title: Xbox CLI: Microsoft's new command-line tool for game developers, with an AI agent skill
description: The Xbox CLI is in public preview. It automates game setup, sandboxes and test accounts from the terminal and ships a skill that teaches AI agents to use it. How to install it and get started.
date: 2026-12-23
category: Tech News
keywords: Xbox CLI, Xbox developer tools, Xbox CLI install, winget XBOX.cli, Partner Center automation, Xbox sandbox command line, game development AI agent, xbox --skill, Xbox playtest
---

**Microsoft has released the Xbox CLI in public preview: a command-line tool that automates the setup work of making and publishing Xbox and PC games.** It was announced in early December 2026, together with faster approvals and a bigger playtest programme for game developers.

The tool also ships with an "agent skill", so AI coding agents can use it for you.

## What it does

Publishing a game on Xbox means a lot of clicking in Partner Center, Microsoft's publisher portal. The CLI lets you do that work from a terminal or a script:

- **Game setup** in Partner Center.
- **Sandbox configuration.** Sandboxes are private test environments for a game before release.
- **Test account management.**
- **Switching a PC between sandboxes.**

## How to install it

Pick the command for your system:

```bash
# Windows
winget install XBOX.cli

# macOS or Linux
brew install xbox/tap/cli
```

Then sign in and check that it can see your publisher account:

```bash
xbox auth login     # opens your browser
xbox seller list    # lists your Partner Center sellers
xbox sandbox list   # lists your sandboxes
```

`xbox pc sandbox get` shows which sandbox your PC is using. Sandbox IDs are defined in Partner Center, so check there for the right one.

## The AI agent skill

This is the part that sets it apart from most developer CLIs. Run:

```bash
xbox --skill
```

It prints instructions that teach an AI agent how to use the CLI. Microsoft's suggestion is to add one line to your agent's instructions file, such as `AGENTS.md` or `CLAUDE.md`, telling it to run `xbox --skill` first. After that you can ask Claude Code, Codex or Copilot to *"create a new test sandbox and add two test accounts"*, and it knows which commands to run.

Reports say the documentation also covers several AI tools through the Model Context Protocol.

## Other Xbox changes announced with it

- **Faster concept approval:** from up to 14 days down to 1 day for most titles.
- **Bigger playtests:** up to 10,000 players on PC and Xbox consoles.
- **A faster shader compiler.**

## Things to know

- It is a **technical preview**. Commands and output formats will change, so don't build a critical pipeline on exact output yet. Run `xbox --help` on your installed version.
- Support goes through **GitHub Issues** on the project's repository.
- When an agent uses the CLI, it acts with your Partner Center access. Review what it plans to do before it changes anything in a live product.

## Sources

- [Xbox CLI README](https://raw.githubusercontent.com/xbox/cli/main/README.md) (Microsoft, on GitHub)
- [Xbox makes game development and publishing easier](https://gadgetbond.com/microsoft-xbox-developer-updates-late-2026/) (Gadget Bond)
- [Xbox Reveals New Developer Tool Updates](https://finalweapon.net/2026/12/02/xbox-new-developer-tools/) (Final Weapon)
- [Xbox CLI: Everything You Need to Know](https://sparknherd.com/news/xbox-cli-what-it-means-for-game-developers/) (SparkNherd)
