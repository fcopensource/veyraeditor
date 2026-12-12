---
title: Meta releases Muse Ember 1.1, a cheaper model built for subagents
description: Meta's Muse Ember 1.1 cuts token prices 30%, drops the long-context premium and posts higher agent and coding scores. It's free until December 15.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Muse Ember 1.1, muse-ember-1.1, Meta Model API, Meta Muse Ember pricing, Muse Code, Meta AI model December 2026, cheap LLM for subagents, Muse Wonder
---

Meta has released Muse Ember 1.1, an update to the small, low-cost model it launched last month. Meta says the new version is better at agent workflows, coding and multimodal tasks, and costs about half as much per task. For developers, the important numbers are the price, $0.07 per million input tokens and $0.35 per million output tokens with no long-context premium, and a free period that runs through December 15.

## What changed

Muse Ember 1.1 went live on December 8 on Muse Code and the Meta Model API under the ID `muse-ember-1.1`. Meta positions it for high-volume work rather than as a flagship. In Meta's words, "a larger model like Muse Wonder plans, Muse Ember handles the volume." In other words, Ember is meant to be the subagent that reads files, runs repeated coding subtasks and processes documents while a bigger model decides what to do next.

Meta lists four areas of improvement over 1.0:

- **Finishing business workflows.** Meta says 1.1 is more likely to carry multi-step workflows through to the end.
- **Coding subtasks.** It handles the repetitive coding jobs that agents send to a cheaper model more reliably.
- **Long documents and images.** It reads long documents more accurately and picks out fine visual detail.
- **Cost of long context.** A more efficient architecture means extra context adds much less cost per new token. Meta's example is that 1.1 with 256K tokens of context costs about as much per generated token as 1.0 did with 48K.

## Pricing and limits

After the free period ends, Meta Model API pricing is:

- **Input:** $0.07 per million tokens
- **Output:** $0.35 per million tokens
- **Cached input:** $0.002 per million tokens

Meta says the new input and output prices are 30% lower than Muse Ember 1.0's, and cached reads are 50% cheaper. It has also removed the long-context premium, so the same price applies whatever the prompt length. The context window is 1M tokens, and the model can produce up to 512K output tokens.

Outside Meta's own API, the model is also offered through Google Cloud, Cloudflare, Oracle, OpenCode, OpenRouter, Vercel and Box. Prices and rate limits on those platforms are set by each provider, so check them before you route production traffic there.

## Benchmarks

Meta compares Muse Ember 1.1 at maximum reasoning effort with Muse Ember 1.0, Claude Haiku 5.5 and GPT-6 Luna. A selection of the published results:

| Benchmark | Ember 1.1 | Ember 1.0 | Claude Haiku 5.5 | GPT-6 Luna |
|---|---|---|---|---|
| Terminal-Bench 4.1-AA | 54.0 | 41.9 | 33.3 | 12.6 |
| AutomationBench-AA | 42.2 | 37.8 | 13.9 | 20.2 |
| Agents' Last Exam | 66.4 | 61.6 | 57.0 | 57.1 |
| OSWorld 2.1 (partial / binary) | 75.7 / 39.1 | 69.5 / 33.8 | 68.9 / 27.8 | 50.5 / 17.0 |
| Vals Index | 61.7 | 58.1 | 57.0 | 50.3 |

On the Artificial Analysis Intelligence Index v5.0.2, Meta reports 40.8 for Ember 1.1 at a cost of $0.077 per task, against 36.1 for Ember 1.0 at a higher cost per task. As always with vendor tables, these are Meta's chosen benchmarks and settings. The comparison models are the small tiers from Anthropic and OpenAI, not their flagships.

## Safety

Meta says it evaluated Muse Ember 1.1 under its Meta Superintelligence Scaling Framework before release. After mitigations, the model came in below the framework's high-risk thresholds for chemical and biological, cybersecurity, and loss-of-control risks. It received the same core safety training as Meta's larger models and runs behind the same system guardrails on the Meta Model API.

## How to try it

The quickest route is Muse Code or the Meta Model API using the model ID `muse-ember-1.1`. Because requests are free until December 15, this is a good week to run your own evals before billing starts. If you already reach models through a gateway such as OpenRouter or Vercel, Ember 1.1 is listed there too, which makes it easy to A/B it against the model you use today.

Meta's announcement does not say whether calls to Muse Ember 1.0 will be moved to 1.1 automatically, so if you pinned the old version, check the API docs and update the model string yourself.

## What it means for developers

**Small models are where agent costs are decided.** Most tokens in an agent run come from routine work: reading files, summarizing tool output, retrying small edits. Meta is pricing Ember for that layer. At $0.35 per million output tokens, a subagent that produces a few million tokens a day costs very little, and the 1M context window means you can hand it whole files or logs without trimming.

**No long-context premium changes the design math.** Several providers charge more once a prompt crosses a size threshold, which pushes developers toward aggressive chunking. A flat price lets you send large contexts when it helps accuracy, and the 1.1 architecture keeps the per-token compute cost of long contexts down. Measure latency, though: a cheap long prompt is not necessarily a fast one.

**The planner and worker split is becoming the norm.** Meta is explicitly pitching Ember as the worker behind a larger planner. That pattern works across vendors too. You can keep a frontier model you trust for planning, such as [Claude Fable 5.2](/blog/claude-november-2026-fable-5-2) or [GPT-6.3 Astra](/blog/openai-releases-gpt-6-3-astra-in-chatgpt-codex), and route high-volume subtasks to whichever small model scores best on your own tasks.

**Treat the benchmark jump with care.** A Terminal-Bench gain from 41.9 to 54.0 in one point release is large. Run Ember 1.1 on a sample of your real agent traces, including failure cases, before you move traffic. Cheap retries are only cheap if the model eventually gets the answer right.

**Check where your data goes.** With seven third-party platforms offering the model, the same model ID can mean different data handling, logging and retention terms. Pick the provider whose terms match your requirements, not just the lowest price.

## Sources

- [Muse Ember 1.1](https://research.meta.ai/blog/muse-ember-1-1) (Meta)
