---
title: Cursor is now Grok Build, with @Build and multiplayer cloud agents
description: SpaceXSI renamed Cursor to Grok Build, rewrote the Agents Window and swapped @Cursor for @Build. Here's what changed and what stays the same.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Cursor is now Grok Build, Grok Build desktop app, Cursor rename, @Build Slack, Grok Build TUI, Cursor Agents Window rewrite, Cursor multiplayer cloud agents, SpaceXSI Cursor, import Claude Code settings Grok Build
---

Cursor has a new name. On November 30, SpaceXSI announced that "Cursor becomes the Grok Build desktop app," bringing its own coding tools and Cursor's under one brand, with the Grok Build terminal app as the companion. A week later, on December 7, the `@Cursor` mention in Slack and other tools gave way to `@Build`, and cloud agents became multiplayer by default. If your team uses Cursor, the editor itself works the same, but some integrations and team workflows have changed.

## What the rename covers

SpaceX completed its acquisition of Cursor in August, and Cursor published "Cursor is now a part of SpaceX" on August 14. The November 30 announcement on grok.com says the product and machine learning teams have since merged. The new lineup is:

- **Grok** for general chat
- **Grok Build** for coding, aimed at developers and enterprise teams
- **Grok Bot** for AI teammates in general knowledge work
- **Grok API** for voice, image and other products
- **Grok Origin**, described as an agent-first code repository

According to the announcement, "the core app experience is unchanged" for the IDE, agent sessions and third-party models. Cursor's site now shows a "Cursor is now Grok Build" banner on its pages, and its changelog entries use the new name. The announcement does not mention pricing changes, and it gives no date for retiring the Cursor name elsewhere.

## A rewritten Agents Window

The biggest product change is the Agents Window, which the company now treats as the main interface for working with agents. It has been completely rewritten. Grok Build says it "loads faster, uses less memory, and is 3x more responsive." Heavy work has moved to worker threads, and the window no longer runs on VS Code internals. It's designed to manage many agents in parallel.

The new Agents Window is in open beta, with a wider rollout planned over the coming weeks. The 3x figure is the company's own claim and comes without published methodology.

## The terminal app and switching from other tools

The Grok Build TUI keeps its interface but now runs an improved version of Cursor's agent harness. New features include agent-to-agent messaging, code mode and workflows, dynamic memory, and remote control from the mobile app. Third-party models from Anthropic and Google, plus open models, are available in the terminal.

Three commands are clearly aimed at people coming from competing tools:

- `/import-claude` brings over Claude Code settings
- `/resume-claude` resumes a previous Claude Code session
- `/resume-codex` resumes a previous Codex session

The terminal section of the announcement doesn't name OpenAI among the model providers. The Grok Build product page, however, lists GPT among supported models alongside Grok, Claude, Gemini and open-weight models such as Kimi, DeepSeek and Qwen, with an "Auto" mode that routes each request to a model. If your team depends on a specific OpenAI model, check the model list in your own account.

## @Build and multiplayer cloud agents (December 7)

Starting December 7, you mention `@Build` instead of `@Cursor` in Slack, Microsoft Teams, Linear, Jira and similar tools. On GitHub pull requests the changelog still shows `@cursor`. The announcement says command-line and API automations that call `agent` keep working as written.

The same day, the changelog entry "Multiplayer Agents Everywhere you Work" changed how cloud agents behave in shared spaces:

- **Steering.** Teammates can join a running agent in a thread, add context or redirect it without stopping it.
- **Status and shorter replies.** `@Build` confirms the task right away, posts live status updates and replies only to relevant messages.
- **Permissions in the thread.** When an agent needs clarification or permission, it asks the right person in the thread and tells the channel what it's waiting for.
- **Team-owned service accounts.** Agents started from shared surfaces run under a team service account, not the creator's account. Personal secrets, files and resources are not attached to the cloud agent VM.
- **Per-user attribution.** An agent runs as the teammate currently steering it. It uses that person's auth, sends approval prompts to them privately, opens PRs and credits commits under their name, and bills usage to them.

There are behavior changes to plan for. Shared follow-ups must be turned on under **Team Followups** in Cloud Agents settings, or by a team admin. Multiplayer agents no longer load personal secrets, files or skills, so workflows that relied on them need team-level or environment-level configuration. Agents fall back to a personal account when launched on a personal self-hosted machine, in a personal environment, or in a team that limits cloud agents to individual users. Only members of the same team with their own access to the repository can view or steer an agent.

## What it means for developers

For individual users, the rename is mostly cosmetic for now. The editor, your settings and your agent sessions carry on. The practical work falls on teams: update any Slack or Teams habits, docs and bots that mention `@Cursor`, and review which agents depended on personal secrets, since those workflows will break under service accounts.

The service-account change is a good one for security. An agent started in a busy Slack channel shouldn't carry one engineer's personal credentials, and attributing commits and costs to whoever is steering makes audit trails more accurate. It does mean you'll need to set up team-level credentials and MCP connections properly instead of relying on whoever launched the agent.

The bigger question is direction. Cursor built its reputation as an editor that let you pick any frontier model. Grok Build still routes across several providers, but the branding now puts SpaceXSI's own models at the center, and the terminal announcement leaves OpenAI out. The `/import-claude` and `/resume-codex` commands show where the company sees its competition. Teams with long-term plans around Cursor should watch the model list and pricing page over the next few months instead of assuming nothing will change. For a reminder of what can go wrong around agent tooling, Cursor's [November security incident update](https://cursor.com/blog/security-incident-update) is worth reading too.

## Sources

- [Cursor is now Grok Build](https://grok.com/news/cursor-is-now-grok-build) (Grok Build)
- [Multiplayer Agents Everywhere you Work](https://cursor.com/changelog/multiplayer-slack) (Cursor changelog)
- [Grok Build product page](https://grok.com/product/build) (Grok Build)
- [Cursor is now a part of SpaceX](https://cursor.com/blog/joining-spacex) (Cursor blog)
- [An update on our recent security incident](https://cursor.com/blog/security-incident-update) (Cursor blog)
- [SpaceXSI renames Cursor as Grok Build, rewrites Agents Window](https://letsdatascience.com/news/spacexsi-renames-cursor-as-grok-build-rewrites-agents-window-3a1a7912) (Let's Data Science)
