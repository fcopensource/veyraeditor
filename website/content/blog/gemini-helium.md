---
title: Gemini Helium is here: faster, cheaper and built for subagents
description: Google released Gemini Helium on December 18, 2026. What it costs, how it compares with Gemini 4 Hydrogen, and what to check before you switch your app to it.
date: 2026-12-19
category: Tech News
keywords: gemini helium, gemini helium pricing, gemini helium vs hydrogen, google gemini api, ai subagents
image: /blog/covers/gemini-helium.jpg
imageAlt: 3D render of a glowing helium atom with two electrons orbiting on thin metal rings
---

Google released Gemini Helium on December 18, 2026. It replaces Gemini 4 Hydrogen as the fast, high-volume model in the family, and it is already generally available in the Gemini API and Google AI Studio, on both the free and paid tiers.

The short version: Google says Helium reaches Hydrogen's best intelligence score at its default thinking level while writing over 40% fewer output tokens. Output tokens are usually the expensive part of an agent's bill, so that is the number to test first.

## The key facts

| | Gemini Helium |
|---|---|
| Model ID | `gemini-helium` |
| Released | December 18, 2026 (generally available) |
| Input | Text, images, video, audio, documents |
| Output | Text |
| Context window | 1,048,576 tokens, shared by input and output |
| Output limit | 65,536 tokens per request by default |
| Thinking levels | `minimal`, `low`, `medium`, `high` (default), `xhigh` |

Helium does not generate images or audio, and it does not support the Live API. Context caching is implicit only: the model page says explicit caching is not supported.

## What it costs

Prices are per 1 million tokens on the paid tier. Output includes thinking tokens.

| Mode | Input | Output | Cached input |
|---|---|---|---|
| Standard | $1.50 | $7.50 | $0.075 |
| Batch | $0.75 | $3.75 | $0.0375 |
| Flex | $0.75 | $3.75 | $0.0375 |
| Priority | $2.70 | $13.50 | $0.135 |

The free tier costs nothing, but Google uses free-tier content to improve its products. Don't send customer data or private code through it.

Batch and Flex are half the standard price. If a job can wait, such as tagging a backlog or summarizing logs overnight, that is the easiest saving available.

## How it compares with Hydrogen

These are Google's own published numbers, and some come from internal tests:

- **Artificial Analysis Intelligence Index v5.1:** 55 at `xhigh`, up from 50.
- **GraphWalks, 256k to 1M tokens:** 86.8%, up from 58.5%. This tests whether a model can still reason over very long inputs.
- **SWE-sweep at `xhigh`:** 9.1%, up from 5.3%, or 18.9% against 13.5% when run with parallel subagents in Google's Antigravity CLI.
- **Indirect prompt injection (Gray Swan 2.0):** 1.3% of attacks succeeded, down from 3.7%.

The long-context jump matters most for developers who feed a model whole repositories or long transcripts. A 1M-token window only helps if the model can use what is in it.

The prompt injection figure is better, not solved. An agent that reads web pages or email still needs limited permissions and a person approving risky actions.

## Why Google is talking about subagents

Google describes Helium as a model for "high-volume workloads, parallel subagents, computer use, coding, and complex everyday tasks".

The idea is simple. A stronger model plans the work and splits it up. Several cheaper, faster models then each take one piece: search this folder, write that test, check this page. Many small calls run at once, so speed and price per call matter more than having the smartest model on every step.

## Should you switch?

Try it if you already use Hydrogen, or if you pay a frontier model to do routine work. Before you change production:

1. **Run your own prompts.** Compare quality, output tokens and time on 50 or so real requests.
2. **Set the thinking level yourself.** The default is `high`. Simple extraction may work as well on `minimal` or `low` for less money.
3. **Check your PDF handling.** Helium sends page images by default. The release notes say to set `content_layers` to `["page_image", "page_text"]` if you also want the extracted text.
4. **Check your caching.** If you depend on explicit caching, Helium doesn't support it.

For a wider comparison, see our guide to the [best AI models for coding in December 2026](/blog/best-ai-models-for-coding-december-2026).

## Sources

- [Introducing Gemini Helium](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/) (Google)
- [Gemini Helium model page](https://aistudio.google.com/docs/models/gemini-helium) (Google AI Studio)
- [Gemini API release notes](https://aistudio.google.com/docs/changelog) (Google AI Studio)
- [Gemini Developer API pricing](https://aistudio.google.com/docs/pricing) (Google AI Studio)
