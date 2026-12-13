---
title: Linear launches Workbench, a cloud IDE for coding agents, plus Linear Code and a Review Agent
description: At Orbit, Linear introduced Workbench for steering Codex, Claude Code, Cursor, Devin and its own Linear Code agent, a Review Agent priced per review, and Signals.
date: 2026-12-13
category: Tech News
readingTime: 5
keywords: Linear Workbench, Linear Code, Linear Review Agent, Linear Orbit 2026, cloud IDE for agents, cloud coding agent, Linear Signals, Linear Autopilot, AI code review pricing
---

Linear, the issue tracker used by many software teams, is moving further into the coding itself. At its Orbit event on December 9, the company introduced Workbench, which it calls "a cloud IDE for all your agents," along with its own cloud coding agent, Linear Code, a Review Agent for pull requests, a feedback tool called Signals and new Autopilot workflows. The pitch is that the planning context already in Linear (issues, projects, specs and customer feedback) should flow straight into the agents writing the code and the reviews that check it.

CEO Karri Saarinen summed up the thinking in SD Times' coverage: "Writing code is becoming the easy part." In his view, the hard work moves to deciding what to build, directing agents and reviewing what they produce.

## Workbench

Workbench is a single interface, on desktop and mobile, to "start, steer, and review work across all your agents." According to Linear's product page and docs, it supports:

- **Linear Code**, Linear's own cloud agent
- **Other cloud agents**, including Codex, Cursor, Devin or an agent you built
- **Local agents**, Codex or Claude Code running on your own computer with a subscription you already have

Sessions start from an issue or a short prompt, and the agent gets the related issues and projects as context, so you do not have to paste them in. Sessions live in the cloud and are grouped by project. Ones waiting on a decision or review are highlighted, and you can snooze the rest. You can give feedback while the agent works, ask for another pass, or take over in the terminal. Diffs, code comments and screenshots appear next to the conversation, and you can open a live preview of a session before merging.

Workbench has two modes. **Chat** answers questions about attached projects and issues. **Code** investigates bugs or implements changes and can open a draft pull request.

### How to turn it on

Workbench is an opt-in beta. Each user enables it under **Preferences → Workbench → Enable Workbench**, and can make it the default home page under **Preferences → General**. Turning it on only changes your own preferences.

Two details from the docs are worth knowing:

- Seeing the Code option does not mean cloud coding is available. A workspace admin has to enable Linear Code.
- Local coding runs through the Linear desktop app on a connected computer, and it pauses when the machine sleeps, including when you close a laptop lid.

## Linear Code

Linear Code is the cloud agent behind Workbench's Code mode. It runs in isolated cloud environments that you configure once, with a GitHub repository, setup scripts and variables. Linear says it runs relevant checks, tests visible changes in the browser and provides screenshots, recordings or a live preview of UI changes. Requests can come from Linear or Slack, and teammates can join an active session to add context. Linear says it supports Claude Code, Codex and open-weight models with adaptive routing, and repository access follows your GitHub permissions.

### What it costs

- Turning on Workbench does not use AI credits, and Chat is included in your plan.
- Cloud coding uses Linear AI credits for model usage and sandbox runtime.
- With bring-your-own-key, added in November, your model provider bills model usage, while sandbox time still uses Linear credits.
- Local coding uses no Linear credits, although your agent provider's limits and charges still apply.

## Review Agent

The Review Agent checks pull requests against product intent and past decisions, not just code quality. It looks for missed requirements, changes that undo an earlier decision or break a constraint, and work that overlaps with another team's project. A companion feature, Guides, explains what changed in a PR and why.

Linear reports results from 3,913 merged PRs in customer workspaces: it says 97% of the agent's findings were confirmed valid and engineers fixed about 72% before merging. These are Linear's own numbers.

Pricing is usage-based: **$0.98 per standard review** and **$2.60 per deep review**, which adds product, performance and idiomatic checks and up to five custom criteria. Simple re-reviews are free, and new workspaces get trial credits that expire after 30 days. Linear says neither it nor its model providers train on customer code.

## Signals, Documents and Autopilot

Signals gathers customer feedback into Linear and groups it by the underlying problem, keeping the original conversations attached. Documents, which shipped on December 3, gives specs and plans a home next to projects, with nested pages and a workspace wiki. Autopilot, which Linear lists as coming soon, covers Project Autopilot, which records confirmed decisions, and Triage Autopilot, which investigates incoming bugs and can hand them to the coding agent.

## What it means for developers

**Agent choice without tool sprawl.** Many teams already run several agents. Workbench tries to give them one queue and one review surface, whichever agent wrote the code. Being able to use local Claude Code or Codex sessions on existing subscriptions lowers the cost of trying it.

**Context is the real product.** The bet is that an agent which starts with the issue, the spec and past decisions does better work than one starting from a bare prompt. That is plausible, but it depends on your Linear data being up to date.

**Watch the meter.** Cloud sessions, sandbox time and per-review fees add up. Set spend limits before you roll this out widely.

## Sources

- [Workbench](https://linear.app/workbench) (Linear)
- [Workbench documentation](https://linear.app/docs/workbench) (Linear)
- [Linear Code](https://linear.app/code) and [Review Agent](https://linear.app/reviews) (Linear)
- [Linear changelog](https://linear.app/changelog) (Linear)
- [Linear unveils AI-agent platform](https://sdtimes.com/ai-agents/linear-unveils-ai-agent-platform-linking-customer-feedback-to-code-review/) (SD Times, for the event date and CEO quote)
