---
title: Grok Build vs Claude Code vs Codex vs GitHub Copilot: AI coding agents compared (December 2026)
description: Grok Build vs Claude Code vs Codex vs GitHub Copilot compared: AI coding agent pricing, models, IDE, terminal and cloud support, and sandboxing, as of December 2026.
date: 2026-12-18
category: Tech News
readingTime: 9
keywords: Grok Build vs Claude Code, Claude Code vs Codex, Codex vs Copilot, best AI coding agent 2026, AI coding agents compared, Claude Code pricing, Codex pricing, GitHub Copilot pricing, Grok Build pricing, AI coding agent sandbox
---

Grok Build vs Claude Code vs Codex vs GitHub Copilot is the comparison most teams are making this month. Cursor became Grok Build on November 30, OpenAI shipped GPT-6.3 Astra, Anthropic tightened Claude Code's sandbox, and GitHub moved Copilot to AI credits. All four are now AI coding agents that plan work, edit files, run commands and open pull requests. They differ in price, in which models they use, in where they run and in how they keep an agent from doing damage. This guide compares them as of December 2026, using each vendor's own pricing pages and documentation.

## AI coding agents compared at a glance

| | Grok Build | Claude Code | Codex | GitHub Copilot |
|---|---|---|---|---|
| **Company** | SpaceXSI (formerly Cursor) | Anthropic | OpenAI | GitHub (Microsoft) |
| **Free plan** | Yes, limited, Grok models only | No | Yes, GPT-6 Luna | Yes, 2,000 completions a month |
| **Entry paid plan** | Plus, $8/month | Pro, $20/month | Go, $8/month | Pro, $10/month |
| **Models** | Grok and Composer; Claude, GPT, Gemini at API rates | Claude only | OpenAI only | OpenAI, Anthropic, Google, xAI and others |
| **Editor** | Own desktop app | VS Code and JetBrains extensions | IDE extension and JetBrains integration | VS Code, Visual Studio, JetBrains, Xcode, Eclipse |
| **Terminal** | Grok Build CLI | Yes | Codex CLI | Copilot CLI |
| **Cloud agents** | Yes, Premium and up | Yes (web) | Yes (Codex Cloud) | Yes (cloud agent) |
| **Local sandbox** | Off by default | Off until you turn it on | On by default | Opt-in in the CLI |

## Pricing compared

All prices are US list prices per month before tax, from the vendors' pages in December 2026.

**Grok Build** is sold through The X Subscription: Free ($0), Plus ($8), Premium ($30), Super ($100) and Ultra ($200). Each tier gets more Grok Build usage: Premium is "4x more usage compared to Plus," and Ultra 50x. The catch for anyone who wants other vendors' models: "Plus and Free don't include third-party models." On Premium and above, Claude, GPT and Gemini are billed at API list price from prepaid credit. Team seats come at the Premium, Super or Ultra price and add a Grok Build Token Rate of $0.25 per million tokens on eligible third-party models. Cloud agents and automations start at Premium.

**Claude Code** comes with Claude Pro ($20 a month, or $17 a month billed yearly), Max ($100) and Ultra ($200). The free Claude plan does not include it. Team plans cost $25 per Standard seat or $125 per Premium seat when billed monthly. You can also use an Anthropic Console account and pay API rates.

**Codex** is included in ChatGPT Free and Go ($8) for lighter tasks, in Plus ($20) and in Pro, which OpenAI lists as "Plans at $100, $200, or $500 USD per month." Business costs $20 per user per month billed yearly, or $25 monthly. Plus limits are estimates for each five-hour window, and OpenAI says "Pro plans currently have no five-hour limit." An API key works too, billed at API prices.

**GitHub Copilot** has a Free plan, Pro at $10, Pro+ at $39 and Max at $100. Business is $19 per seat and Enterprise $39 per seat. Usage is measured in AI credits worth one cent each: Pro includes 1,500 a month, Pro+ 7,000 and Max 20,000. GitHub Enterprise Cloud customers can now turn on Copilot and pay only for the credits they use.

**What this means:** the cheapest way to an agent with frontier models is Copilot Pro at $10, or Codex in ChatGPT Go at $8 with a smaller model. Grok Build Plus is $8 but only for Grok models. Claude Code has no free tier, but its $20 plan includes the agent with no separate API bill.

## Models each agent uses

**Grok Build** includes Grok 4.7, 4.6, 4.5 and Composer 2.5 in its weekly pool. Its docs list third-party models from Anthropic (including Claude Opus 5.5 and Fable 5.2), Google (including Gemini 4 Neon), OpenAI (including GPT-6.3 Astra) and Meta. OpenAI's continued presence was in doubt until December 2, when OpenAI announced an agreement that "keeps OpenAI models available in Grok Build." An Auto mode routes each request to a model.

**Claude Code** uses Anthropic models only. On Pro, Max, Ultra, Team and Enterprise it defaults to Opus 5.5. You can switch to Sonnet 5.5 or Haiku 5.5 for lighter work, or Fable 5.2 for the hardest tasks. Through Amazon Bedrock, Google Cloud or Microsoft Foundry, some aliases point to older versions.

**Codex** uses OpenAI models only. Plus offers GPT-6.3 Astra, GPT-6.2 Sol and GPT-6 Luna; Free and Go get GPT-6 Luna. Our [GPT-6.3 Astra post](/blog/openai-releases-gpt-6-3-astra-in-chatgpt-codex) covers the flagship model.

**GitHub Copilot** has the widest list: GPT-6.3 Astra, Claude Opus 5.5 and Fable 5.2, Gemini 4 Neon, Grok 4.7, Kimi K3.1 Pro and Microsoft's MAI Code models, among others. Copilot Fusion can choose models for you ([how Fusion works](/blog/github-universe-2026-copilot-app)). Availability depends on plan and client.

If you want one subscription that covers several vendors' models, Copilot and Grok Build (Premium and up) are the options here. If you want the best of one vendor, Claude Code and Codex are made by the model makers themselves.

## Where they run: IDE, terminal and cloud

**Grok Build** is now its own desktop app for macOS, Linux and Windows, with a rewritten Agents Window in open beta. The Grok Build CLI covers the terminal. Cloud agents run on their own virtual machines and can be started from Slack, Microsoft Teams, Linear, Jira and the mobile app with `@Build` ([background](/blog/cursor-is-now-grok-build)).

**Claude Code** runs in the terminal, in VS Code and JetBrains IDEs through extensions, in the Claude desktop app and on the web at claude.ai/code, including the iOS and Android apps. Sessions can move between them: `claude --teleport` pulls a web session into your terminal, and Remote Control lets you continue a local session from your phone. Team and Enterprise plans can send tasks from Slack with Claude Tag.

**Codex** runs in the ChatGPT desktop, web and mobile apps, the Codex CLI, an IDE extension for VS Code, Cursor and Windsurf, a JetBrains integration and Codex Cloud. The CLI now starts cloud tasks with `codex --cloud` and scripts them with `codex exec --cloud` ([details](/blog/codex-cli-cloud-tasks-terminal)).

**GitHub Copilot** is available on GitHub.com, in the Copilot CLI, VS Code, Visual Studio, Eclipse, Xcode and JetBrains IDEs, and in the GitHub Copilot app. Its cloud agent works in a GitHub Actions environment and returns a pull request.

Editors that host agents add more options. JetBrains Air in IDEs, Zed and Devin Desktop can run Codex and Claude's agent through the Agent Client Protocol. Our own editor, Veyra Studio, has a [Claude Code panel](/blog/claude-code-in-veyra-studio) that runs Claude Code with your own Claude account.

## Agent features

All four plan multi-step work, edit files, run tests and open pull requests. The differences are in the extras.

- **Grok Build:** cloud agents each get "a machine of its own" and return a PR "with proof." Cloud agents are multiplayer, so teammates can steer a running agent in a Slack thread. The terminal app adds agent-to-agent messaging and dynamic memory, and commands to import Claude Code settings and resume Claude Code or Codex sessions. Review agents include Bugbot and Security Review, and an Agents SDK lets teams define their own agents.
- **Claude Code:** subagents and background agents for parallel work, hooks that run shell commands before or after actions, skills, MCP servers, cloud scheduled tasks, GitHub Actions and GitLab CI/CD integration, automatic PR code review and the Agent SDK for building custom agents.
- **Codex:** local and cloud tasks in one list (the Agent Command Center), code review, scheduled tasks and long-running work, plugins and skills, browser and computer use, integrations with GitHub, GitLab, Slack and Linear, a GitHub Action and the Codex SDK.
- **GitHub Copilot:** agent mode in the editor, a cloud agent that works from issues, Copilot Projects for tasks across several repositories (public preview), code review with a Max effort level, self-improving automations and [programmatic tool calling](/blog/github-copilot-programmatic-tool-calling). Pro+ and Max can delegate work to third-party agents.

## Security and sandboxing

This is where the four differ most, and where defaults matter.

**Grok Build.** The CLI sandbox uses Landlock on Linux and Seatbelt on macOS and is "Off by default." Profiles range from `workspace` to `strict`, which limits reads to the project and blocks child network access. The docs note that network blocking is enforced only on Linux. Admins can pin a profile. Cloud agents run on dedicated machines, and the product page lists zero data retention, SOC 2 Type 2 and SAML SSO. Agents started from shared spaces run under team service accounts, not a person's credentials.

**Claude Code.** Every action goes through permission rules and a permission mode, from asking before each command to auto mode. Bash sandboxing is off until you turn it on with `/sandbox`, and works on macOS, Linux and WSL2. Anthropic's docs are blunt: "Bash sandboxing isn't a security boundary," and they suggest a container or virtual machine to limit what Claude Code itself can reach. Since version 2.1.341 (December 9), sandboxed commands no longer read saved SSH and cloud logins by default ([our roundup](/blog/claude-code-december-2026-updates)).

**Codex.** OpenAI says "the default permissions mode applies sandboxing automatically." Local work defaults to `workspace-write`, which allows edits and routine commands inside the project, and Codex asks before going further. It uses Seatbelt on macOS, bubblewrap on Linux and WSL2, and a native Windows sandbox in PowerShell. An automatic reviewer agent can approve requests instead of you. Cloud tasks run in an isolated environment, and with public internet off they reach only an allowlist of hosts.

**GitHub Copilot.** The cloud agent works in an ephemeral environment with a firewall on by default and an allowlist for package registries. GitHub warns it "should not be considered a comprehensive security solution," and it does not cover other MCP servers or setup steps. The Copilot CLI has an opt-in local sandbox (`/sandbox enable`) using Seatbelt, bubblewrap or recent Windows 11 builds. Cloud sandboxes, a separate fully isolated Linux environment, are billed by usage.

Whichever you choose, keep secrets out of the repository and the agent's reach. Our guide to [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai) covers the basics.

## Choose X if…

**Choose Grok Build if** you used Cursor and want to keep its editor, you like Grok models, or your team wants multiplayer cloud agents in Slack. Budget for API rates if you need Claude or GPT.

**Choose Claude Code if** you want the agent Anthropic builds for its own models, work mostly in the terminal or an editor you already like, and want deep customization with hooks, skills and subagents. You need a paid Claude plan.

**Choose Codex if** you already pay for ChatGPT, want GPT-6.3 Astra, or want sandboxing switched on from the first run. It also has the lowest-cost entry with Free and Go.

**Choose GitHub Copilot if** your code lives on GitHub, you want many vendors' models under one bill, or you need the widest IDE support, including Visual Studio, Xcode and Eclipse.

Many teams use more than one. Copilot in the editor with Claude Code or Codex in the terminal is a common pairing, and tools like Linear Workbench now manage several agents from one place ([our coverage](/blog/linear-workbench-orbit)).

## FAQ

### Is Grok Build the same as Cursor?

Yes. SpaceXSI renamed Cursor to Grok Build on November 30, 2026, and says the core app is unchanged. Legacy Cursor plans keep working, while new plans are sold through The X Subscription.

### Which AI coding agent is cheapest?

Codex and Copilot both have free tiers, and Codex is included in ChatGPT Go at $8 a month. Copilot Pro at $10 is the cheapest paid plan with a broad model list. Grok Build Plus costs $8 but includes only Grok models.

### Can I use Claude models in Copilot or Grok Build?

Yes. Copilot lists Claude Opus 5.5, Sonnet 5.5 and Fable 5.2, among others. Grok Build offers Claude on Premium and above, billed at Anthropic's API list price from prepaid credit.

### Which coding agent has the safest defaults?

Of the four, Codex is the only one whose docs say sandboxing applies by default for local work. Claude Code, Grok Build and the Copilot CLI need you to turn a sandbox on. All four vendors say a sandbox is not a full security boundary on its own, so use containers and scoped credentials for risky work.

### Do these agents work in VS Code?

Copilot, Claude Code and Codex all have VS Code extensions. Grok Build is now its own desktop app built from Cursor, which was a VS Code fork.

## Sources

- [Cursor is now Grok Build](https://grok.com/news/cursor-is-now-grok-build) (Grok Build)
- [Grok Build product page](https://grok.com/product/build) (Grok Build)
- [Grok Build models and pricing](https://docs.grok.com/build/agents-window/models-and-pricing) (Grok Build docs)
- [The X Subscription pricing](https://docs.grok.com/x-subscription/pricing) (Grok docs)
- [Grok pricing](https://grok.com/pricing) (Grok)
- [Grok Build sandbox](https://docs.grok.com/build/features/sandbox) (Grok Build docs)
- [Our decision on Cursor following its acquisition by SpaceX](https://openai.com/index/our-decision-on-cursor-following-its-acquisition-by-spacex/) (OpenAI)
- [Claude Code overview](https://code.claude.com/docs/en/overview) (Anthropic)
- [Claude Code model configuration](https://code.claude.com/docs/en/model-config) (Anthropic)
- [Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing) (Anthropic)
- [Claude pricing](https://claude.com/pricing) (Anthropic)
- [Claude Code changelog](https://code.claude.com/docs/en/changelog) (Anthropic)
- [Codex pricing](https://learn.chatgpt.com/docs/pricing) (OpenAI)
- [Codex documentation](https://learn.chatgpt.com/docs) (OpenAI)
- [Codex sandboxing](https://learn.chatgpt.com/codex/concepts/sandboxing) (OpenAI)
- [Codex IDE extension](https://developers.openai.com/codex/ide) (OpenAI)
- [Plans for GitHub Copilot](https://docs.github.com/en/copilot/get-started/plans) (GitHub Docs)
- [Copilot plans](https://github.com/features/copilot/plans) (GitHub)
- [Supported AI models in GitHub Copilot](https://docs.github.com/en/copilot/reference/ai-models/supported-models) (GitHub Docs)
- [About cloud and local sandboxes](https://docs.github.com/en/copilot/concepts/about-cloud-and-local-sandboxes) (GitHub Docs)
- [Customize the agent firewall](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/customize-the-agent-firewall) (GitHub Docs)
