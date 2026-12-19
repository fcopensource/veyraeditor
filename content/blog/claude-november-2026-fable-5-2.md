---
title: Claude in November 2026: Fable 5.2, Claude Meetings and self-hosted agents
description: Anthropic in November 2026: cheaper Claude Fable 5.2 and its breaking changes, Claude Meetings, Sheets and Whiteboards, and self-hosted Managed Agents.
date: 2026-11-21
updated: 2026-12-12
category: Tech News
readingTime: 7
keywords: Claude Fable 5.2, Claude Mythos 5.2, Claude Meetings, Anthropic November 2026, Claude Managed Agents, Claude API pricing, claude-fable-5-2, message threads, Anthropic news
---

November was a busy month at Anthropic. In two weeks it shipped a new model generation, a set of workplace tools and a self-hosted way to run Claude agents. Here's what developers need to know, taken from Anthropic's release notes and documentation, including the parts that can break your code.

## Claude Fable 5.2 and Mythos 5.2 (November 9)

Anthropic released **Claude Fable 5.2** (`claude-fable-5-2`) and **Claude Mythos 5.2** (`claude-mythos-5-2`), *"built for demanding reasoning and long-horizon agentic work."* Mythos 5.2 has the same capabilities but is only for organizations verified through Anthropic's verification programs, such as the Cyber Verification Program. Fable 5.2 is available to all customers on the Claude API.

The specs both models share:

- **1M-token context window** (default and maximum) and up to **128k output tokens**.
- **Adaptive thinking is always on.** You control how deeply the model thinks with the `effort` parameter: `low`, `medium`, `high`, `xhigh` or `max`. The default is `high`, and Anthropic says *"most of the gain in capability is already present at `high`."*
- **The tokenizer** introduced with Claude Opus 4.7.

Anthropic's own advice on when to use it is worth noting: for most workloads, start with the latest Claude Opus model, and *"move to Claude Fable 5.2 when your evals on a Claude Opus model at higher effort still don't meet your requirements."*

### Pricing

| | Input | Output |
| --- | --- | --- |
| Fable 5.2 / Mythos 5.2 | $8 per MTok | $40 per MTok |
| Fable 5.1 / Mythos 5.1 | $10 per MTok | $50 per MTok |
| Fable 5.2 fast mode | $16 per MTok | $80 per MTok |
| Fable 5.2 batch | $4 per MTok | $20 per MTok |

That's a 20% cut on input and output compared with 5.1. Cache reads cost $0.20 per MTok. **Fast mode** delivers *"up to 2.5x higher output tokens per second"*; you turn it on by setting `speed: "fast"` on a Messages API request, with no beta header.

### Where you can use it

Fable 5.2 runs on the Claude API, Claude Platform on AWS, Amazon Bedrock (`bedrock-runtime` endpoint only), Claude Models on Google Cloud (both Anthropic-managed and Google-managed) and Claude in Microsoft Foundry. Both models **require 30-day data retention** and aren't available under legacy zero data retention unless Anthropic expressly authorizes it.

### Before you switch: four breaking changes

Moving from Fable 5.1 isn't just a model-ID change. Anthropic lists four changes that can break code:

1. **Editing earlier turns now fails.** If anything before a thinking block changed (the `system` prompt, `tools` or any earlier message), the request gets a **400 error** with *"The block is bound to a different conversation."* If Claude Code, claude.ai, Managed Agents or the Agent SDK builds your requests, nothing changes. If your own code builds them, you're fine as long as you keep `system` and `tools` fixed, only append to `messages`, and send assistant turns back exactly as returned.
2. **Thinking blocks are tied to the model.** Only Fable 5.2 and Mythos 5.2 read Fable 5.2's thinking blocks. Switch to another model mid-conversation and the API silently drops them, so that reasoning is lost.
3. **The old `computer_20251124` tool returns a 400 error** everywhere except Amazon Bedrock. Use the `computer_toolset_20260801` toolset instead.
4. **The advisor tool** (beta) with a Fable 5.2 executor only accepts a Fable 5.2 or Mythos 5.2 advisor.

Two more rules apply to every request: `thinking: {"type": "enabled"}` with `budget_tokens`, or `{"type": "disabled"}`, returns a 400 error; omit `thinking` or send `{"type": "adaptive"}`. And **forced tool use isn't supported**: `tool_choice` of `any` or a named tool returns an error. For schema-valid JSON, keep `tool_choice: {"type": "auto"}` with strict tool use, or use JSON outputs.

Anthropic also notes behavior differences: at `medium` effort and above, prompts asking for less thinking are largely ignored. If easy requests get slow or expensive, lower the effort for those turns.

## Claude Sheets, Whiteboards and Data (November 10)

Anthropic brought Claude further into everyday office work:

- **Claude Sheets** *(beta)*: spreadsheets Claude builds and edits with you, with tabs, formulas, formatting and drop-downs. They export as `.xlsx` or CSV. Anthropic is upfront that *"For now, sheets have simple spreadsheet functionality."*
- **Claude Whiteboards** *(beta)*: a shared board for brainstorming with Claude. It can turn a plan into a board with owners and dates, and export to a doc or deck, or to Lucid, Miro or Vani by Zoho.
- **Claude Data** *(generally available)*, formerly Claude Dashboards: query company data, build data stories and share live dashboards. It needs a data connector, such as a warehouse or CRM.

All three are on **all paid plans**, on web, desktop and mobile. On Team plans they're on by default; on Enterprise, Sheets and Whiteboards are off by default. Admins change this under **Organization settings > Artifacts**.

## Claude Meetings (November 12)

**Claude Meetings** *(beta, Team and Enterprise)* has Claude join your video calls as a visible participant, starting with **Google Meet**, and turn the discussion into notes and action items. To try it:

1. Open **Meetings** in Claude and connect Google Calendar (an organization owner has to allow this first).
2. Pick a meeting and click **Add Claude**, or turn on **Settings > Capabilities > Meetings > Auto-join**.

It saves *"a transcript, summary, and screen descriptions, not audio."* The rules for **outside guests** depend on your plan: on Team, Claude joins calls with external guests by default; on Enterprise, an owner must allow it first. When it isn't allowed, Claude stays out if a guest is invited and leaves if one joins partway through. Admin settings live under **Organization settings > Products > Claude Meetings (beta)**.

The caveats: the beta isn't available to organizations with zero data retention, a HIPAA-ready configuration or customer-managed encryption keys. Notes and transcripts are included on Team and Enterprise, *"Docs and whiteboards made in a meeting are free through February 10, 2027,"* and using connected tools counts toward your usage. Anthropic also advises checking that everyone on a call is comfortable being transcribed.

## Self-hosted Claude Managed Agents (November 12)

Managed Agents, Anthropic's service for running Claude as an autonomous agent, can now be **self-hosted**. Until now you could host the sandboxes where an agent's tools run; now *"you host the service and the sandboxes"*, including the API, the agent loop and the storage for agents, sessions and history. A deployment is a server (`cma-server`), a **PostgreSQL 16 or later** database and workers that run the agent's tools. Model calls go to Anthropic by default, or to Amazon Bedrock, Google Cloud, Microsoft Foundry or your own gateway.

Anthropic suggests self-hosting only if you must store agent data yourself or route model calls to a specific provider. Otherwise self-hosted sandboxes are simpler: with full self-hosting you run, secure and upgrade the server and its database yourself. Some hosted features aren't available self-hosted. Access is through your Anthropic account team.

## Smaller API changes worth knowing

- **Message threads** *(beta, Nov 2)*: the API keeps a long conversation on the server, so each request sends only new messages, with a lower time to first token. Use the `message-threads-2026-08-12` beta header. A thread expires 5 minutes after its last request.
- **IP allowlisting** *(beta, Nov 5)*: refuse requests from addresses not on your list, which limits where a leaked API key works. Up to 1,000 IPv4/IPv6 addresses or CIDR ranges per organization, set up in the Claude Console.
- **Linked billing** *(beta, Nov 17)*: your customers can pay for Claude usage in your app through their own Claude organization. Set `billing_policy` on each request to choose who pays.
- **Retirements**: Claude Sonnet 4.5 was retired on the API on November 30, and fast mode for Claude Opus 4.8 was removed the same day. Claude Opus 4.5 is scheduled for retirement on January 22, 2027.

## What this means for you

- **Using Fable 5.1?** Fable 5.2 is cheaper, but test first if your code edits history, swaps tools mid-conversation or forces tool use.
- **On Sonnet 4.5 or Opus 4.5?** Sonnet 4.5 requests already fail on the API; plan the Opus 4.5 move before January 22.
- **Worried about leaked keys?** IP allowlisting is a cheap extra layer. See our guide to [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai).

To pick between Fable, Opus, Sonnet and Haiku, see [the latest Claude models compared](/blog/latest-claude-models-compared). For Anthropic's December developer news, see [Claude Code in December 2026](/blog/claude-code-december-2026-updates).

## Sources

- [Claude Platform release notes](https://platform.claude.com/docs/en/release-notes/overview) (Anthropic)
- [What's new in Claude Fable 5.2](https://platform.claude.com/docs/en/models/fable-5-2/whats-new-fable-5-2) (Claude Platform docs)
- [Self-hosted Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/self-hosted) (Claude Platform docs)
- [Claude Meetings is now available in beta](https://claude.com/changelog/claude-meetings-beta) (Claude changelog)
- [Use Claude Meetings](https://support.claude.com/en/articles/18325154-use-claude-meetings) (Claude Help Center)
- [Claude Sheets, Whiteboards and Data](https://claude.com/resources/articles/sheets-whiteboards-data) (Claude)
- [Working with Claude Sheets, Whiteboards, and Interactive Connectors](https://claude.com/resources/articles/more-ways-to-work-with-claude-sheets-whiteboards-and-interactive-connectors) (Claude)
