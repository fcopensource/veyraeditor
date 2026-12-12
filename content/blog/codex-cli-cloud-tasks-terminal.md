---
title: Codex CLI brings Cloud tasks into the terminal and drops codex cloud
description: Codex CLI 0.174 to 0.177 add codex --cloud, scripted Cloud runs with exec --cloud and an Agent Command Center, and remove codex cloud and codex apply.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Codex CLI cloud, codex --cloud, codex exec --cloud, codex cloud command removed, codex apply removed, Codex Agent Command Center, Codex CLI 0.175.0, OpenAI Codex changelog December 2026, Codex Vertex AI setup
---

OpenAI shipped four Codex CLI releases between December 4 and December 11, and together they change how the terminal client works with Codex Cloud. You can now start and resume Cloud chats with a `--cloud` flag, run Cloud tasks from scripts with `codex exec --cloud`, and see local and Cloud tasks in one list. The old `codex cloud` and `codex apply` commands are gone, so any scripts that call them need updating.

## Cloud chats from the terminal (0.174.0, December 4)

Codex CLI 0.174.0 lets the terminal client start and reopen conversations that run in Codex Cloud instead of on your machine. The release notes put it simply: "Start a Cloud chat with `codex --cloud`, or reopen one with `codex resume --cloud`."

You can pick the environment for a new Cloud chat with `--env <ENV_ID>`, and the CLI remembers the environment you chose for each project. In practice, that means you only pick it once per repository.

```bash
# Start a Cloud chat
codex --cloud

# Reopen an earlier Cloud chat
codex resume --cloud
```

The same release adds the **Agent Command Center**, a view that lists local and connected Cloud tasks together. It's optional and sits behind the `features.tui_workspace` setting. With it on, you can dock the task list beside a full-screen conversation on a wide terminal and resize it.

Two other 0.174.0 changes are worth noting:

- **Guided setup for Google Cloud Vertex AI and custom gateways** is now on by default at terminal sign-in. Compatible HTTPS gateways can fill the model picker from their `/models` endpoint.
- **`/status` is now a tabbed report** with live usage, rate limits and the active chat's confirmed permissions. You can copy one field or the whole report.

## Scripted Cloud runs, and two commands removed (0.175.0, December 9)

Codex CLI 0.175.0 adds `codex exec --cloud`. With it, a script can start Cloud tasks, resume existing Cloud threads and get the results streamed back as JSON. This is the non-interactive counterpart to `codex --cloud`, and it's the piece CI jobs and internal tooling will care about.

The same release removes two older commands. In OpenAI's words: "Removed the legacy `codex cloud` and `codex apply` commands. Use `codex exec --cloud` for non-interactive Cloud runs." If you have shell aliases, Makefile targets or CI steps that call either command, they will fail after upgrading.

There's a second breaking change that's easy to miss. The `-c` / `--config` flag is deprecated and now accepts only legacy configuration keys. For anything else, OpenAI points you to the dedicated command-line flags or to `config.toml`. Teams that pass one-off overrides through `-c` in wrapper scripts should check them before rolling out 0.175.0.

Other additions in 0.175.0:

- **`/diff` now covers the whole worktree**, including staged, unstaged and untracked changes, even when you run it from a subdirectory.
- **`tui.max_conversation_width`** in `config.toml` caps the width of the conversation and prompt box on very wide terminals.
- **Agent Plugins can declare hooks** in `plugin.json`. These hooks go through the existing hook approval flow, so a plugin can't quietly add a hook without your approval.

The bug fixes include Ctrl+C and Ctrl+D working again on non-ASCII keyboard layouts in supported terminals, and `--approve-for-me` no longer carrying over to conversations opened with `/new` or `/resume`. That second fix matters if you rely on approvals staying scoped to one conversation.

## Plugins in Cloud and the model default (0.177.x, December 11)

Codex CLI 0.177.0 lets you search installed ChatGPT plugins with `/plugins` in Cloud and mention them with autocomplete. It also adds faster switching between conversations and Command Center tasks, Vim count support, and OpenTelemetry export through managed gateways.

Patch release 0.177.3 made GPT-6.3 Astra the default model in the bundled catalog for Amazon Bedrock and Google Vertex AI. It also fixed reasoning and Fast mode options that those platforms don't support. If you run Codex through either cloud provider, the default model changes when you update. Our [GPT-6.3 Astra coverage](/blog/openai-releases-gpt-6-3-astra-in-chatgpt-codex) explains what the model itself changes.

## Desktop app changes

The Codex desktop app got matching updates. Version 26.1204, released December 8 for macOS and Linux with Windows following through the Microsoft Store, shows suggested changes in pull request comments and lets you download files from SSH projects. It also shows the last blocked action when automatic review stops a turn. On managed devices, admins can now block local Codex sessions entirely. Version 26.1209 (December 10) added Recents in Code Review and an option to collapse test file diffs, and drafts now persist when you return to a pull request.

## What it means for developers

The direction is clear: OpenAI wants one Codex client that can drive work on your laptop or in the cloud, with the same commands. The old split, where `codex cloud` was a separate mode and `codex apply` pulled a Cloud diff into your checkout, is being folded into the main command set and a single task list.

A few practical points:

- **Audit your scripts now.** `codex cloud`, `codex apply` and most `-c` overrides are the breaking changes. Search your repos and CI configs for them before you bump the version. Pin the CLI version in CI if you can't update everything at once.
- **`exec --cloud` is the automation hook.** JSON streaming output makes it easier to wire Cloud tasks into pipelines, bots and dashboards without screen-scraping the TUI.
- **Admins get more control.** Blocking local sessions on managed devices lets a company require Cloud-only use, where policies and environments are set centrally. Expect some teams to use it.
- **Expect more churn.** Four CLI releases in a week, including removed commands, is a fast pace. Read the changelog before each update, not after.

Teams weighing local against cloud agents should note that the choice is becoming a flag rather than a separate tool. That makes it easy to start a task locally and move heavier work to the cloud without changing how you work.

## Sources

- [Codex changelog](https://learn.chatgpt.com/docs/changelog) (OpenAI)
- [Codex CLI release 0.174.0](https://github.com/openai/codex/releases/tag/rust-v0.174.0) (OpenAI on GitHub)
- [Codex CLI release 0.175.0](https://github.com/openai/codex/releases/tag/rust-v0.175.0) (OpenAI on GitHub)
