---
title: GitHub Universe 2026: the Copilot app, Copilot Fusion and Projects
description: GitHub Universe 2026: Copilot app Projects, Copilot Fusion model routing, code review Max and approvals, and Copilot included with GitHub Enterprise.
date: 2026-11-21
updated: 2026-12-12
category: Tech News
readingTime: 7
keywords: GitHub Universe 2026, GitHub Copilot app, Copilot Fusion, Copilot Projects, Copilot code review Max, Copilot approvals, GitHub Copilot news, GitHub Universe recap
---

GitHub Universe 2026 opened on **October 28**, and its message was simple: *"Completed work, not more code, is the output that matters."* Nearly every announcement was about getting Copilot from an issue all the way to a merged pull request. A few weeks on, these features are showing up in VS Code and JetBrains IDEs too, so here's the recap, with how to try each one and what it costs where GitHub has said.

## The GitHub Copilot app

The headline was the **GitHub Copilot app**, pitched as *"From issue to merge, in one app."* GitHub says it's *"designed from the ground up for agentic software delivery"*: a place outside the editor where you hand work to agents, follow it and review the results. It isn't only for code; GitHub mentions writing specs, presenting design discussions and analyzing telemetry in the same place.

**Session continuity** ties it to the rest of your tools. You can start and follow the same cloud agent session across the Copilot app, VS Code, the CLI and the web. GitHub's example: *"Start from your phone at standup, steer it from VS Code at your desk, and check in on it from github.com at lunch."* The agent keeps running in the cloud while you switch.

The Universe release of the app also added:

- **Connected tools.** Pull in context from tools such as Slack and Figma to research a request, draft a specification or work through a design.
- **Image generation and editing** from chat, in plain language.
- **Computer use** *(public preview, macOS and Windows)*. Copilot can read app content, click controls, type and move between desktop apps, including apps with no API, command-line interface or MCP integration. It asks for approval before controlling an app, and organizations can disable it through managed settings. To turn it on, open **Settings > Computer Use** and enable **Enable Computer Use**; on macOS you also grant Accessibility and Screen Recording permissions.

## Copilot Projects: one goal, many repositories

**Copilot Projects** let you *"run agent work across multiple repos in fully managed, parallel sessions."* For teams with a frontend, backend and shared library in separate repositories, it's the first time one Copilot task can span all three.

How it works, per GitHub's changelog:

1. Start a project in the Copilot app and describe what you want done.
2. Add context: repositories, design mocks, Slack threads or meeting notes.
3. Choose the models and tools for the job.
4. Copilot runs as many agents as it needs and brings back results, such as pull requests, for your review.

You can also attach **project automations** for repeatable tasks. For a focused change in one repository, you can still start a session straight from that repository. Projects are in **public preview**.

## Copilot Fusion: several models, one task

**Copilot Fusion** is now **generally available**. Instead of picking a model, you pick Fusion and it decides which model or models handle each prompt. It combines GitHub's earlier Project HydraFusion orchestration with Copilot's automatic model selection.

To use it, open the model picker, select **Copilot Fusion** and choose an effort level:

- **Fusion Standard**: versatile models for everyday coding.
- **Fusion High**: more capable models for harder tasks and deeper reasoning.
- **Fusion Max**: the most capable models for the most demanding work.

Behind the scenes Fusion uses one of three patterns: **Single** (one model does the task), **Cascade** (a cheaper model drafts, a quality check decides whether to escalate) or **Critique** (one model drafts, another reviews, the first revises).

GitHub's benchmark claim: in the Artificial Analysis Coding Agent Index, *"Copilot Fusion Max scored 60, within two points of Claude Code with Opus 5.5 Max,"* at about half the average API cost per task, about half the tokens and about 40% less time. Those are GitHub's own figures, so treat them as a starting point and test on your own repositories.

**Pricing and availability:** Fusion is billed per model it uses, at each model's standard rate. *"For a limited time, users on paid Copilot plans will receive a 30% discount on model costs when using Copilot Fusion."* It's available on all Copilot plans in VS Code, the Copilot app, Copilot CLI and JetBrains IDEs. If you used auto, HydraFusion or HydraFusion Max in preview, your choice moves to the matching Fusion level automatically.

For admins, Fusion only uses models enabled in your enterprise and organization policies. Administrators can exclude a model from Fusion without disabling it for everyone, and can make Fusion the default model through Enterprise managed settings. VS Code 1.146 has since added Fusion to its model comparison view; see our [VS Code 1.146 and 1.147 roundup](/blog/vs-code-1-147-november-2026).

## Copilot code review Max and approvals

- **Max** *(public preview)* joins Lite and Balanced as a third review effort level. It runs several independent review agents on models from different providers, then an aggregation agent reconciles their findings into one review. GitHub says it *"posted the highest F1 score on ReviewBench for high-severity issues."* It takes longer and uses more AI credits than Lite or Balanced, so GitHub suggests it for risky changes such as authentication logic or shared libraries.
- **Approvals** are now **generally available**. When turned on, Copilot can approve a pull request, and that approval counts toward your required approvals. Push new commits and the approval is dismissed, just like a human's.

To try them: pick **Max** for one pull request from the **Reviewers** bar, or set it as the default for a repository, organization or enterprise. Admins can cap the maximum effort level. Approvals are **off by default**; admins turn them on at enterprise, organization or repository level, and repository admins choose which file paths Copilot may approve. Both are available on Copilot Pro, Pro+, Max, Business and Enterprise. We covered later code review changes in [Copilot code review adds dependency scans](/blog/copilot-code-review-dependency-scans).

## Copilot automations that improve themselves

**Copilot automations** are AI workflows in your repository that run in the cloud, manually, on an event or on a schedule. They can now **learn from outcomes**: a triage automation can notice whether people change the labels it applied, and a review automation whether developers accept its comments. They then propose changes to their own prompts, tools or triggers, and **each change comes to you for review** before it applies. Automations are available on Copilot Pro, Pro+, Max, Business and Enterprise.

## Copilot included with GitHub Enterprise

GitHub Enterprise customers can now use Copilot features without a separate Copilot subscription, and *"You pay for the AI credits you use."* The details from the changelog:

- It's available now for **GitHub Enterprise Cloud** customers working with a GitHub or Microsoft account team. Self-serve customers will get it in stages; their current subscriptions are unaffected.
- Usage is metered from the first request against your enterprise budget, with **no included monthly AI credits per seat**.
- Code completion and next edit suggestions keep working with no budget left. Copilot Chat, code review and cloud agents need available budget.
- Users without a GitHub Enterprise license can get the same access through **Copilot Standalone at $10 per user per month**.
- Copilot Business and Copilot Enterprise remain on sale.

## The infrastructure behind it

GitHub says it has added **4 million CPU cores, 160 PB of high-speed storage and 50 Tb/s of network capacity** this year, and is moving to a multi-region deployment in Azure, expected to finish early next year.

## What this means for you

- **Try Fusion before you pin a model.** If you switch models by hand today, Fusion Standard is the low-effort default, and the 30% discount makes it cheaper to test.
- **Turn on approvals carefully.** An AI approval that counts toward required reviews is a policy decision. Start with narrow file paths.
- **Enterprise admins: check budgets.** With no included credits, alerts and limits matter from day one.
- **You still own the merge.** More agent output means more diffs to read. Projects and Max reviews help, but they don't replace knowing what changed.

## Sources

- [GitHub Universe 2026: Evolving every layer of the stack](https://github.blog/news-insights/company-news/github-universe-2026-evolving-every-layer-of-the-stack/) (The GitHub Blog)
- [GitHub Copilot app, Universe releases](https://github.blog/changelog/2026-10-28-github-copilot-app-universe-releases/) (GitHub Changelog)
- [Route and orchestrate models with GitHub Copilot Fusion](https://github.blog/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/) (GitHub Changelog)
- [Copilot code review: Merge with confidence with Max and approvals](https://github.blog/changelog/2026-10-28-copilot-code-review-merge-with-confidence-with-max-and-approvals/) (GitHub Changelog)
- [Copilot Automations now learn from outcomes and self-improve](https://github.blog/changelog/2026-10-28-copilot-automations-now-learn-from-outcomes-and-self-improve/) (GitHub Changelog)
- [GitHub Enterprise now includes access to GitHub Copilot](https://github.blog/changelog/2026-10-28-github-enterprise-now-includes-access-to-github-copilot/) (GitHub Changelog)
- [Visual Studio Code 1.146 release notes](https://code.visualstudio.com/updates/v1_146)
