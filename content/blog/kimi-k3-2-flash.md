---
title: Kimi K3.2 Flash: Moonshot's first small, cheap model for everyday work
description: Moonshot AI's Kimi K3.2 Flash brings a 1M-token context, image and video input and very low cached-input prices. What is live today, what it will cost and when to pick it over K3.1 Pro.
date: 2026-12-23
category: Tech News
keywords: Kimi K3.2 Flash, Moonshot AI, Kimi K3.2 Flash price, Kimi K3.2 Flash API, Kimi K3.2 Flash open weights, Kimi Code, cheap AI model, 1M context model, Kimi K3.1 Pro vs K3.2 Flash
---

**Kimi K3.2 Flash is the first "Flash" model from Moonshot AI: a small, fast model for high-volume everyday work.** It was released on December 22, 2026. It has a 1-million-token context window and understands images and video as well as text.

Moonshot's bigger model, Kimi K3.1 Pro, is still the strongest open-weights model on several leaderboards. K3.2 Flash is not meant to replace it. It is meant to do the many small jobs that make K3.1 Pro too slow or too expensive.

## What you can use today

The model is live in the Kimi website, the mobile apps, Kimi Work and Kimi Code. In Kimi Code you switch to it with the `/model` command. Moonshot says the rollout can take up to 12 hours to reach every account.

Two things are **not** out yet:

- **The API.** Moonshot says it arrives in the coming weeks.
- **The open weights.** Also promised for the coming weeks, with no exact date.

So for now, K3.2 Flash is something you try in Moonshot's own apps, not something you wire into your product.

## What it will cost

Reported API prices for when access opens:

| | Price per 1M tokens |
|---|---|
| Input | $0.30 |
| Cached input | $0.006 |
| Output | $1.20 |

The cached-input price is the interesting one. Moonshot says it is 98% cheaper than uncached input. Coding agents and chat apps resend the same files and system prompt again and again, so most of their input is cached. For that kind of work, input becomes almost free and you mostly pay for output.

These figures come from launch coverage, not a live price page, so check Moonshot's platform when the API opens.

## How good is it?

Moonshot is honest about the trade-off. It says K3.1 Pro is still stronger on demanding tasks, and that there is still a gap between K3.2 Flash and the frontier models from the big US labs.

One independent write-up reports that K3.2 Flash ties K3.1 Pro on a general intelligence index at about a sixth of the price. Treat that with care until more independent results are published, and test it on your own tasks.

## Built for swarms of small agents

Moonshot pitches a specific setup: K3.1 Pro acts as the planner, and it hands pieces of work to many K3.2 Flash sub-agents that run in parallel. The big model thinks, the small models do.

This is the same pattern many teams already use with a large and a small model from one family, such as Opus and Haiku from Anthropic. A cheap, fast worker model makes it affordable to run ten of them at once.

## A safety note from Moonshot

Moonshot recommends setting clear access limits, because K3.2 Flash may look at files outside the task you gave it. If you use it as a coding agent:

1. Run it inside the project folder only, or in a container.
2. Keep `.env` files and keys out of its reach. Our guide on [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai) shows how.
3. Review its changes before you commit them.

## Should you switch?

- **For quick everyday tasks** in the Kimi apps, try it now. It is built to be fast.
- **For your own product,** wait for the API and the final price page, then compare it with other cheap models such as [DeepSeek V4.1 Flash](/blog/deepseek-v4-1-flash-1214) and [Mistral 5 Flash](/blog/mistral-5-nano-flash).
- **For hard coding work,** stay on a stronger model. See our [best AI models for coding](/blog/best-ai-models-for-coding-december-2026) ranking.

## Sources

- [Moonshot launches Kimi K3.2 Flash, the company's first small model for everyday work](https://siliconangle.com/2026/12/22/moonshot-launches-kimi-k3-2-flash-the-companys-first-small-model-for-everyday-work/) (SiliconANGLE)
- [Moonshot AI launches Kimi K3.2 Flash with 1M context](https://www.testingcatalog.com/moonshot-ai-launches-kimi-k3-2-flash-with-1m-context/) (TestingCatalog)
- [Moonshot AI Launches Kimi K3.2 Flash for High-Volume Workloads](https://www.unite.ai/moonshot-ai-launches-kimi-k3-2-flash-for-high-volume-workloads/) (Unite.AI)
- [Moonshot AI Targets High-Volume Business Workloads With Cheaper, Faster Kimi K3.2 Flash](https://www.pymnts.com/news/artificial-intelligence/2026/moonshot-ai-targets-high-volume-business-workloads-with-cheaper-faster-kimi-flash/) (PYMNTS)
