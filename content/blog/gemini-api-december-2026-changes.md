---
title: Gemini API in December 2026 brings Argon retirement, higher Carbon prices and paid cache writes
description: Gemini 4 Carbon's intro pricing has ended, Argon requests move to Carbon on December 15, and Gemini 4 cache writes get a 1.25x charge from January 12.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Gemini API changes December 2026, Gemini 4 Argon deprecated, Gemini 4 Carbon pricing, Gemini 4 caching price change, gemini-2.5-pro deprecation, cache_control mode off, Gemini API changelog, Gemini 4 Live
---

If you call the Gemini API, your bill and your model routing may change this month without a single line of your code changing. Google's changelog for the first two weeks of December includes the end of introductory pricing for Gemini 4 Carbon, automatic redirection of Gemini 4 Argon and two Gemini 2.5 models, and a new charge for cache writes on Gemini 4 that starts January 12. Here is what changed and what to check.

## Gemini 4 Carbon now costs twice as much

Gemini 4 Carbon became generally available on November 10 with introductory pricing of $2.00 per million input tokens and $10.00 per million output tokens. That period ended on November 30. Since December 1, the standard paid rates apply:

- **Input:** $4.00 per million tokens
- **Output:** $20.00 per million tokens, including thinking tokens
- **Cached input:** $0.20 per million tokens

Batch and Flex are half of that ($2.00 and $10.00), and Priority costs $7.20 and $36.00. In other words, the old introductory price is now what you pay on Batch or Flex. If you have latency-tolerant work running on Carbon, such as nightly evals or bulk document processing, moving it to Batch or Flex gets you back to the November price.

## Argon requests move to Carbon on December 15

Gemini 4 Argon is deprecated. From December 15, it can no longer be selected in Google AI Studio, and API requests to `gemini-4-argon` will be served by Gemini 4 Carbon at Carbon rates. Google says the two models "share the same API schema and rate limits," so existing integrations should keep working.

The changelog includes one warning worth taking seriously: Carbon can spend more thinking tokens on complex tasks. Before the switch, review your `thinking_level` and `max_output_tokens` settings and your client timeouts. A request that fit comfortably under a timeout on Argon may not on Carbon, and since output pricing includes thinking tokens, longer reasoning also means a larger bill.

## Gemini 2.5 Pro and 2.5 Flash are redirected

Two older models were redirected on December 1:

- `gemini-2.5-pro` now routes to Gemini 3.8 Flash, billed at Gemini 3.8 Flash rates.
- `gemini-2.5-flash` now routes to Gemini 3.5 Flash-Lite, billed at its rates.

`gemini-2.5-flash-lite` is not deprecated. On December 10, Google also retired `gemini-omni-1.1-flash`, which now routes to `gemini-omni-1.2-flash`.

Automatic routing keeps requests from failing, but it means the model answering is no longer the one you tested. Google recommends updating model strings, and you should re-run evals against the model you are actually getting, especially where 2.5 Pro was swapped for a Flash model.

## Cache writes on Gemini 4 will cost extra from January 12

The change with the widest reach is to caching. Gemini 4 models only support implicit caching, and today cache writes have no surcharge and no storage fee, while cached reads get a 95% discount.

From January 12, 2027:

- Cache writes on all Gemini 4 models cost **1.25x** the base input rate for your service tier.
- Cached reads stay at **0.05x** the base input rate.
- Written context gets a **default minimum TTL of 5 minutes**, which Google says makes cache hits more predictable for repeated prefixes such as agent loops.
- Caching stays on by default, so requests you don't change will start paying the write charge.

Batch API jobs are not affected for now and keep free implicit caching. Gemini 3 and earlier pricing does not change.

If your traffic is mostly one-off prompts that rarely share a prefix, you would pay 25% more on cacheable input for no benefit. The caching docs describe an opt-out per request:

```python
cache_control={"mode": "off"}
```

In REST it is `"cache_control": { "mode": "off" }`. This stops new cache writes for that turn but still lets the request read existing cache entries. You can add it now; it takes effect when paid writes begin. On the Interactions API, `cache_control` is not inherited across `previous_interaction_id` turns, so you need to send it on every turn where you want to opt out.

Two related additions landed earlier in the month. On December 4, Google started keeping evicted implicit cache prefixes for Gemini 4 in encrypted SSD storage for up to 12 hours at no storage fee, with SSD hits getting the same 95% discount. Projects with an approved zero data retention exception stay on memory-only caching. On December 3, a public preview of `system_input` steps in the Interactions API (`v1beta`) began letting you change system instructions or tools mid-conversation without invalidating the prompt cache.

## New models this month

Not everything is a price change. The Live API gained `gemini-4-live` and `gemini-4-live-translate` on December 2, with token prices matching Gemini 3.8 Live and Gemini 3.5 Live Translate respectively. On December 8, Google released the Nano Banana 3 image model as `gemini-nano-banana-3` (paid tier only), and on December 10 it shipped `gemini-transcribe-1` and `gemini-transcribe-live-1`. We cover those in [Nano Banana 3](/blog/google-nano-banana-3-image-model) and [Gemini Transcribe 1 and MAI-Transcribe-2.5](/blog/gemini-transcribe-1-mai-transcribe-2-5).

## What it means for developers

**Audit model strings this week.** Search your code and config for `gemini-4-argon`, `gemini-2.5-pro`, `gemini-2.5-flash` and `gemini-omni-1.1-flash`. Requests to these names are already redirected or will be soon, so your quality and cost baselines are out of date.

**Recalculate Carbon budgets.** Anyone who sized a project on November's prices will see Carbon costs double on standard requests. Gemini 4 Neon ($3.00 / $15.00) and Gemini 4 Hydrogen ($1.50 / $7.50) are cheaper options if your evals allow it, and Batch or Flex halves the price of non-urgent work.

**Decide on caching per workload, not per project.** The new pricing rewards prompts that repeat a long prefix within a few minutes, such as agents, chat with a fixed system prompt, or many questions against one document. A cache read at 0.05x pays back the 0.25x write premium after a single reuse. For one-shot classification or extraction where every prompt is different, set `cache_control` to off. Measure your real cache hit rate before choosing.

**Expect providers to keep tuning cache pricing.** Charging for writes but guaranteeing a minimum TTL is a trade: you pay a little more up front in exchange for more predictable hits. As more traffic comes from agents that resend the same context many times, cache rules matter as much as list prices, and they are worth tracking in your cost reviews.

## Sources

- [Gemini API changelog](https://aistudio.google.com/docs/changelog) (Google)
- [Gemini API pricing](https://aistudio.google.com/docs/pricing) (Google)
- [Context caching](https://aistudio.google.com/docs/caching) (Google)
