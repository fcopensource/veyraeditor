---
title: GitHub Copilot for JetBrains adds cron automations, run stopping, and a proxy bypass
description: GitHub's December 24 Copilot plugin update adds a preview cron trigger for automations, a stop control for runs, and a No proxy for setting.
date: 2026-12-30
category: Tech News
readingTime: 5
keywords: GitHub Copilot JetBrains, Copilot automations cron, JetBrains IDE AI plugin, Copilot inline chat, MCP elicitation, custom HTTP proxy settings, Copilot agent mode, IntelliJ Copilot update
---

GitHub's December 24 release of the Copilot plugin for JetBrains IDEs adds a cron trigger for automations, currently in preview, and a way to stop an automation run that is already in progress. The same release changes how inline chat hands off to Copilot Chat and adds settings that matter for teams working behind an internal network. If you run agent tasks from a JetBrains IDE, the update removes a few rough edges around scheduling, review, and proxy configuration.

## Scheduled automations and stopping a run

The headline feature is the cron trigger. According to the [GitHub changelog entry](https://blog.github.com/changelog/2026-12-24-automations-cron-trigger-and-more-in-copilot-for-jetbrains/), you can use a cron trigger to run a task at specific times. The same entry says you can stop an active run from its run details. Before this, a run you started had to finish on its own, so a stop control is useful when an agent is looping or heading in the wrong direction.

The changelog does not show the cron expression syntax or list limits on how often a schedule can fire. GitHub's documentation for the separate GitHub Copilot app describes a CRON option for local automations, where you enter a custom expression and the app shows a readable preview of the schedule. That page covers the app, not the JetBrains plugin, so treat it as a related reference rather than a description of the plugin's behavior. [Using automations in the GitHub Copilot app](https://docs.github.com/api/article/body?pathname=%2Fen%2Fcopilot%2Fhow-tos%2Fgithub-copilot-app%2Fusing-automations) also notes that a cloud automation can run when your computer is off, which the changelog does not mention for the JetBrains version.

## Inline chat handoff

Inline chat can now move into Copilot Chat through a Continue in Chat button. Unaccepted edits go with the conversation, so you do not have to reject and regenerate them. Inline chat sessions also stay in your chat history, so you can return to them later. This helps when a quick edit grows into a multi-file task and you want the longer-running context in the chat panel.

The release also says inline change review is more reliable after repeated edits and when you reopen edited files. It restores keyboard navigation to chat actions and improves text contrast when the IDE theme and editor color scheme differ.

## MCP input requests and tool review

When an MCP server asks for input during a tool call, Copilot agent now shows that request in the conversation. You can answer in a form inside chat, or follow a link to respond in the browser. You can also cancel or decline. This matters for MCP servers that need an OAuth step or a value the model cannot supply. Before this, those prompts were easy to miss while the agent waited.

On the tool-run side, choosing Comment declines a request and sends feedback to the agent. Copy Command copies the shell command so you can review it before running it yourself. Assisted approvals are now generally available for Copilot agent sessions.

## Proxy bypass for internal hosts

In Settings > GitHub Copilot > Network, the new "No proxy for" field takes a list of hosts that Copilot should connect to directly. The changelog gives internal MCP servers as the main example. You keep the custom HTTP proxy for external traffic while internal services are reached without it. Teams that route all outbound traffic through a proxy have often had to choose between a working proxy and reaching internal tools. This setting removes that trade-off.

The changelog does not document the format of the host entries, such as whether wildcards or CIDR ranges are accepted. Check the settings page in your IDE before you rely on a pattern.

## Remote sessions and other changes

Sessions can now start from either end of a remote connection. If the remote host allows it, you can begin a chat inside the connected environment. With remote access on, other Copilot clients can also start sessions on your machine. The "Allow creating new sessions" setting is on by default, so review it if you share a machine or work on a network where that matters. Shared remote sessions now persist after an IDE restart and resume when another device opens them.

Enterprise admins should note that enabling sandbox in managed settings now turns off the local harness.

## Availability and pricing

The changelog does not list pricing, plan requirements, or usage limits for the new features. The cron trigger is labeled preview. The other features are described as part of the current plugin release, and the changelog points to the JetBrains Marketplace listing for the latest version. Check your Copilot plan and your organization's policy before you rely on automations for regular work.

## How to try it

Update the GitHub Copilot plugin from the JetBrains Marketplace, then open the agent mode picker to find Autopilot. Start with one low-risk automation on a cron trigger, confirm it runs at the expected time, and practice stopping a run from its run details. If you work behind a proxy, add your internal MCP host under "No proxy for" and confirm the server still responds.

## What it means for developers

Scheduling and stop control move agent work closer to ordinary CI-style operation, and that raises the stakes for permissions. A scheduled run has no one watching when it starts, so the approval mode and the set of tools it can call should be narrower than what you use in an interactive session. The new MCP input cards help here because a server can no longer ask for a credential silently in the background without your notice in the chat.

Teams with strict network rules get the most practical benefit from the proxy change. Limit the "No proxy for" list to hosts that truly must bypass the proxy, because each direct connection is outside the proxy's logging and filtering.

Next steps are straightforward. Update the plugin, test one scheduled automation in a non-production repository, and document which tools it may call. If you rely on the cron trigger after preview, watch the changelog for the syntax and limits, which the December 24 post does not yet describe.

## Sources

- [Automations cron trigger and more in Copilot for JetBrains](https://blog.github.com/changelog/2026-12-24-automations-cron-trigger-and-more-in-copilot-for-jetbrains/) (GitHub Changelog)
- [Using automations in the GitHub Copilot app](https://docs.github.com/api/article/body?pathname=%2Fen%2Fcopilot%2Fhow-tos%2Fgithub-copilot-app%2Fusing-automations) (GitHub Docs)
