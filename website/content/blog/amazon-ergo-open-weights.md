---
title: Amazon Ergo: a 1.1 trillion parameter coding model you can download
description: Amazon has released Ergo, an open-weights model for coding agents. What it scores, what it costs on Bedrock, how big the download is, and its honest list of limits.
date: 2026-12-19
category: Tech News
keywords: amazon ergo, amazon open weights model, ergo bedrock pricing, coding agent model, mixture of experts
image: /blog/covers/amazon-ergo-open-weights.jpg
imageAlt: 3D render of a 16 by 16 field of dark pillars with eight of them glowing amber
---

Amazon released Ergo on December 1, 2026, during its re:Invent conference. It is a reasoning model for software engineering and long-running agents, and the weights are free to download.

Amazon is better known for renting out other companies' models. With Ergo it is offering its own, and letting you take it home.

## What is inside

Ergo has 1.1 trillion parameters but uses only 55 billion for each token. Every layer holds 256 routed experts plus one shared expert, and just 8 of the 256 switch on at a time. The picture above shows that ratio: 256 pillars, 8 lit.

| | Amazon Ergo |
|---|---|
| Parameters | 1.1T total, 55B active |
| Context window | 1M tokens |
| Maximum output | 128K tokens |
| Knowledge cutoff | June 2026 |
| Input | Text only |
| Smallest download | 626 GB |
| Full BF16 download | 2.22 TB |

"You can download it" and "you can run it" are different things. At 626 GB for the most compact version, this needs serious server hardware. SGLang and vLLM supported it from day one.

## Price and speed on Bedrock

On Amazon Bedrock, Ergo costs $1 per million input tokens, $0.03 per million cached input tokens and $3 per million output tokens. Amazon quotes over 400 output tokens per second. A Turbo mode, in limited preview, reaches 2,200.

Speed like that changes how an agent feels. At 400 tokens per second, a 2,000-token patch arrives in about five seconds.

Look at the cached price too. Coding agents send the same files again and again, so most of their input is repeated. At $0.03 per million, that repetition becomes almost free.

## How well does it code?

Amazon published a wide table that includes tests Ergo loses, which is good practice. Higher is better.

| Benchmark | Ergo | Kimi K3.1 Pro | Claude Opus 5.5 | GPT-6 Astra |
|---|---|---|---|---|
| DeepSWE | 74.2 | 77.9 | 71.3 | 71.2 |
| FrontierSWE v2 | 31.5 | 29.3 | 62.3 | 65.5 |
| Terminal-Bench 4.0 | 46.2 | 63.3 | 65.2 | 58.3 |
| Amazon's internal AI SWE test | 65.4 | 58.6 | 85.3 | 80.8 |

Most of these runs are Amazon's own, and a few come from public leaderboards. The pattern is clear enough. Ergo is among the best open-weights coding models, trades wins with Kimi K3.1 Pro, and sits well behind the top closed models on the hardest tasks.

## The limits Amazon admits

The model card is refreshingly direct:

- **No images.** Ergo can't read screenshots or diagrams, which rules out "make it look like this picture".
- **It always reasons.** There is no way to turn thinking down, so simple requests use more tokens than they need.
- **First attempts can miss.** Amazon recommends letting the agent test and check its own changes.
- **Narrow focus.** Expect weaker results on general knowledge and science.

## The license

Ergo uses Amazon's own Open-Weights License. It is free, and it lets you run, fine-tune, change and redistribute the model and build commercial products, as long as you follow the acceptable use policy. It is not MIT or Apache, so read it before you commit.

## Is it worth trying?

Yes, if you already use AWS and want a cheaper model for everyday agent work. Give it the routine jobs, such as tests, refactoring and dependency updates, and keep a stronger model for design decisions.

Whatever you choose, let the agent run your tests. A model that checks its own work will beat a slightly smarter one that doesn't. Our [guide to the best AI models for coding](/blog/best-ai-models-for-coding-december-2026) covers the closed options.

## Sources

- [Introducing Amazon Ergo](https://www.aboutamazon.com/amazon-ergo) (Amazon)
- [Amazon Ergo model card](https://huggingface.co/Amazon-FMR/Ergo) (Amazon on Hugging Face)
