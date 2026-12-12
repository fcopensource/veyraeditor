---
title: VS Code 1.146 and 1.147: model routers, Send Later and agents in your browser
description: VS Code in November 2026: model routers, scheduled and draft agent requests, Browser Use, Skills over MCP on by default, and the Local harness ending soon.
date: 2026-11-21
updated: 2026-12-12
category: Tech News
readingTime: 7
keywords: VS Code 1.147, VS Code 1.146, VS Code November 2026, VS Code release notes, model router, Send Later, Skills over MCP, Copilot Fusion, Local harness deprecation, VS Code update
---

Microsoft shipped two VS Code releases a week apart in November 2026: **1.146 on November 11** and **1.147 on November 18**. Almost everything new is about **agents**: how you queue work for them, which model does the work, and what they're allowed to touch. Many features are experimental and off by default, so below you'll find the setting for each one, how to try it, and the one change you can't opt out of.

To update, use **Check for Updates** in VS Code.

## VS Code 1.147 (November 18)

Microsoft's own summary: *"Have a task in mind but not ready to send it? This week, save requests as drafts or schedule them for later."*

### Send Later *(experimental)*

Schedule an agent request for a specific time, for example to check a build once it finishes or follow up on a review in the morning.

1. Turn on `sessions.sendLater.enabled` (Agents window only) and `chat.automations.enabled`.
2. Open the **Send Later** menu on the chat send button, pick **Choose Date and Time**, then **Schedule**.
3. Or just ask in plain language: *"Check the build in 10 minutes."*

Scheduled requests only work for sessions on **This Computer**. The local agent host must be running at the scheduled time; *"Scheduling doesn't wake a sleeping computer,"* and a missed request runs once the host is available again.

### Draft requests *(experimental)*

With `sessions.drafts.enabled`, you can keep several unsent requests side by side, each with its own workspace, agent, model and attachments. Drafts survive restarts, and a draft is only removed once its request is accepted, so a failed send doesn't lose your work.

### Model routers *(experimental)*

A model router lets you describe which model you want for which kind of work. A small decision model, `gpt-6-luna-decisions`, matches each request to one of your routes. To try it:

1. Add `"chat.copilot.modelRouter.enabled": true` to your user `settings.json`.
2. In a Copilot harness chat, type `/model-router` and describe how you want requests routed.
3. Pick the router in the model picker.

Routers are YAML files in `~/.agents/model-routers/`. The release notes' example routes multi-step building and refactoring to Opus, and quick questions to GPT-6 Luna. Microsoft says routers *"are at an early stage."*

### Browser Use *(preview)*

Agents can drive your **default browser (Google Chrome or Microsoft Edge)**, which means they can reuse sessions where you're already signed in. It needs the **GitHub Copilot browser extension**, a Copilot harness session running on your own machine, and **Node.js 22 or later** on your PATH.

1. Enable `chat.agentHost.browserUse.enabled` and restart VS Code.
2. In a local Copilot session, run `/plugin enable browser-use`.
3. Ask for a task, such as *"Open my app at localhost:3000, check the navigation, and capture a screenshot."*
4. Approve site access when asked, and do sign-ins and sensitive steps yourself. If something fails, run `/browser-use:doctor`.

Because the agent works in your real browser profile, think about which sites you let it into. Separately, the integrated browser can now preview **HTML files from SSH, WSL or Dev Container workspaces** (`workbench.browser.enableRemoteProxy`).

### Visual chat responses

In the Agents window, answers can include **HTML previews** (`chat.htmlPreview.enabled`, used with the `/html-preview` skill) and **native visuals** such as metrics, tables and bar charts (`chat.nativeComponents.enabled`, experimental, used with `/vscode-ui`). Both are off by default. HTML previews don't run scripts, forms or external resources.

### Skills over MCP is now on by default

MCP servers can automatically provide skills to the model (SEP-2640). This was a preview in 1.146. The first time a server offers skills, VS Code asks you to allow them; afterwards you'll see them on the **Skills** tab of the Agent Customizations editor. To opt out, disable `chat.agentHost.mcpSkills.enabled`.

### Tell the permission reviewer what you consider safe

With assisted permissions, an LLM reviewer approves low-risk tool calls for you. The new `chat.permissions.assisted.instructions` setting lets you give it rules in plain words, such as *"Always ask before installing packages or pushing to a remote."* Your instructions can't override permission rules, organization policy or the sandbox. The reviewer also no longer treats requests from automations or other agents as if you wrote them, so you may see more approval prompts there.

### Smaller 1.147 changes

- **Inbox mode** gained an **acknowledge** action and workspace and environment filters.
- **Screenshots of other app windows** can be attached to chat (experimental), and any image attachment can be cropped and marked up.
- **Markdown tables** can be edited cell by cell, and `<details>` sections render as collapsible blocks.
- **Panel corners and spacing** are customizable with `workbench.sizeCustomizations`.
- When a sandboxed terminal command fails for lack of file access, you can grant access for the session, workspace or user and retry **inside** the sandbox.

### For enterprises

Previously, any Copilot enterprise-managed setting disabled the **Claude and Codex harnesses**. Admins can now permit them by listing `"claude"` and/or `"codex"` in `vscode.allowedHarnesses` (file-based or MDM-managed settings only). Microsoft's caveat matters: *"Permitting a harness doesn't make it enforce your managed settings."* Claude and Codex sessions run without Copilot's managed permission, sandbox, MCP and plugin controls. Managed shell permission rules also accept regular expressions now, for example `Shell(/^git\s+(push|pull)\b/)`.

## VS Code 1.146 (November 11)

- **Inbox mode** *(experimental)*: enable `sessions.list.inboxEnabled` (off by default), then choose **Grouping > Inbox Mode** in the Agents window. Sessions that need you appear at the top, above Working, Ready to merge, On hold and Done. You can dismiss, put on hold or snooze the rest.
- **Model comparison** *(preview)*: run one prompt across several models, judge the results and combine them with a synthesizer. You can now include **Copilot Fusion** and its effort tiers. Setting `sessions.chat.compareAgents.tools.enabled` lets agents launch comparisons themselves.
- **Chat windows** *(preview)*: enable `sessions.chatWindows.enabled`, then right-click a chat and choose **Open in > New Window**, or drag it out. You can arrange the chat, editors and terminal inside each window.
- **Extensions in the Agents window** *(experimental)*: search and install from the Marketplace without switching windows, with a warning for extensions that won't fully work there.
- **Continue a Copilot CLI session in VS Code** *(experimental)*: type `/code` in the CLI. It needs **Copilot CLI 1.0.107 or later** with experimental features on (`/settings experimental on`). Approvals you granted only to the CLI process don't carry over.
- **Masked environment variables in the sandbox**: with `chat.agent.sandbox.credentials.envVars`, sandboxed tools see a placeholder, and the real value is only injected into HTTPS requests to hosts you list.
- **Narrower permission prompts**: the Copilot harness now suggests allowances for specific domains, commands and directories instead of whole tools.
- **Mermaid 12** for diagrams in chat, Markdown previews and notebooks.
- Copilot sessions now follow VS Code's **proxy configuration**, including PAC files and Kerberos.

## The change to plan for: the Local harness is going away

1.146 **deprecated the Local harness**, one of the agent harnesses that runs Copilot chat sessions. The release notes are blunt: *"the Local harness is deprecated and will be removed in three months (February 2027)."* Until then it's *"functionally frozen,"* and new features target the **Copilot harness**, which has been the default for new sessions since VS Code 1.143.

What to do:

1. Start a new session and check the harness picker says **Copilot**. If it does, you may not need to do anything.
2. If your team still uses the Local harness, follow Microsoft's Local-to-Copilot harness transition guide, which covers customization compatibility and continuing existing conversations.
3. Admins: the `vscode.temporaryDefaultToLocalHarness` managed setting will be removed at the same time.

1.147 also **deprecates VS Code desktop on macOS Ventura and macOS Sonoma**, and on 32-bit ARM Linux. If you still run those systems, plan an OS upgrade.

## What this means for you

- **Nothing changes until you opt in**, except two things: Skills over MCP is on by default, and the Local harness is on a clock.
- **If you use agents a lot**, Inbox mode, drafts and Send Later are worth enabling together; they're built to work as one queue.
- **If you care about secrets**, look at sandbox environment-variable masking before letting agents call APIs. Our guide to [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai) covers the basics.
- **If you're an admin**, read the Claude and Codex harness caveat carefully before allowing them.

For the Copilot Fusion background, see our [GitHub Universe 2026 recap](/blog/github-universe-2026-copilot-app).

## Sources

- [Visual Studio Code 1.147 release notes](https://code.visualstudio.com/updates/v1_147)
- [Visual Studio Code 1.146 release notes](https://code.visualstudio.com/updates/v1_146)
