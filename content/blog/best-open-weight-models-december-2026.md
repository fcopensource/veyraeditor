---
title: Best open-weight AI models in December 2026: how close are they, and what do they cost?
description: The strongest AI models you can download in December 2026, from Kimi K3.1 Pro to NVIDIA Cascade-3. Scores, prices, hardware and licenses, and how far behind the closed models they really are.
date: 2026-12-23
category: Guides
keywords: best open-weight models December 2026, best open source LLM 2026, Kimi K3.1 Pro, Amazon Ergo, Mistral 5 Flash, DeepSeek V4.1 Flash, Nemotron Cascade-3, INTELLECT-4, open weights vs closed models, self-host LLM
---

**The best open-weight model in December 2026 is Kimi K3.1 Pro. It scores 46 to 47 on the Artificial Analysis Intelligence Index, against 65 for the top closed model, Claude Opus 5.6.** So open models are still clearly behind on raw intelligence. Where they win is cost: many cost a small fraction per task, and you can run them on your own servers.

"Open weights" means you can download the trained model and run it yourself. It does not always mean open source in the strict sense: the training data is usually private, and some licenses add conditions.

## The shortlist

| Model | Maker | Size (total / active) | License | Best for |
|---|---|---|---|---|
| Kimi K3.1 Pro | Moonshot AI | 2.8T / 104B | Kimi K3.1 Pro License | Strongest all-round open model |
| Amazon Ergo | Amazon | 1.1T / 55B | Amazon Open-Weights License | Coding agents |
| Mistral 5 Flash | Mistral AI | 422B | See our post | Cheap general use |
| DeepSeek V4.1 Flash 1214 | DeepSeek | see model card | MIT | Coding on a budget, no license worries |
| INTELLECT-4 | Prime Intellect | 284B / 13B | MIT | Long automation jobs |
| Nemotron-Labs Cascade-3 | NVIDIA | about 31.6B / 3B | OpenMDW 1.1 | Fast self-hosted coding agent |

## 1. Kimi K3.1 Pro: the strongest

Kimi K3.1 Pro is the top open-weights model on the Artificial Analysis index. On Vals AI's Terminal-Bench 4.1 it scored 64.14%, tying Google's Gemini 4 Carbon, with the lowest cost per test in that top group at $4.57.

The catch is size. At 2.8 trillion parameters, self-hosting it needs a serious multi-GPU server. Most teams will use it through an API. Moonshot published the weights in November under its own license, which allows commercial use.

Moonshot's new small model, [Kimi K3.2 Flash](/blog/kimi-k3-2-flash), is due to get open weights in the coming weeks too.

## 2. Amazon Ergo: built for coding agents

Amazon reports 74.2% on DeepSWE, which it calls the best result for a US open-weights model. That is Amazon's own number. On Bedrock it costs $1 per million input tokens, only $0.03 for cached input, and $3 for output. Read our [Amazon Ergo post](/blog/amazon-ergo-open-weights).

## 3. Mistral 5 Flash: cheap and capable

Mistral 5 Flash scores about 37 on the Artificial Analysis index and costs $0.21 / $0.60 per million tokens through Mistral. Its smaller sibling, Nano, fits on one GPU. Read our [Mistral 5 post](/blog/mistral-5-nano-flash) for the license details.

## 4. DeepSeek V4.1 Flash 1214: no license surprises

The December update scored 44.95% on Vals AI's Terminal-Bench 4.1 at only $0.68 per test, and it uses the MIT license, the most permissive common one. Read our [DeepSeek V4.1 Flash post](/blog/deepseek-v4-1-flash-1214).

## 5. INTELLECT-4: very cheap for long jobs

Prime Intellect's agent model writes Python to call tools, and costs $0.10 / $0.40 per million tokens on OpenRouter. It leads its group on automation tests but is not the best at pure coding. Read our [INTELLECT-4 post](/blog/intellect-4-open-agent-model).

## 6. Nemotron-Labs Cascade-3: small and fast

NVIDIA's coding model uses only about 3B parameters per token and fits on a single 80 GB GPU. NVIDIA reports 85.3 on Terminal-Bench 2.1 (an older, easier version of the test than 4.1). Read our [Cascade-3 post](/blog/nemotron-labs-cascade-3).

## How far behind are open models?

Two ways to look at it:

- **On intelligence:** about 18 points behind the top closed model on the Artificial Analysis index (Kimi K3.1 Pro at about 47, Opus 5.6 at 65). That is a real gap on the hardest tasks.
- **On cost:** open models are often several times cheaper per task. Earlier in 2026, analyses of the same index found open models delivering about 85% of the top closed score for under a fifth of the cost per task.

One important detail: those cost figures use **hosted API prices**. Running a model yourself can be cheaper at large, steady volumes, or much more expensive if your GPUs sit idle.

## When to choose open weights

Pick an open-weight model when:

- **Your data must stay on your own servers**, for legal or customer reasons.
- **You run a high volume of simple tasks**, where cost per task matters more than top quality.
- **You want to fine-tune** a model on your own data.
- **You don't want to depend** on one vendor's prices and policies.

Stay with a closed frontier model when you need the best possible answer on hard problems. See our [best AI models for coding](/blog/best-ai-models-for-coding-december-2026) ranking and our guide on [measuring cost per task](/blog/ai-model-cost-per-task-explained).

## Sources

- [Kimi K3.1 Pro: Intelligence, Performance & Price](https://artificialanalysis.ai/models/kimi-k3-1-pro) (Artificial Analysis)
- [Best Open Source LLMs (December 2026): Ranked by Benchmark](https://www.morphllm.com/best-open-source-llm) (Morph)
- [Open-Weight LLMs in December 2026: How Far Behind, What a Task Really Costs](https://hitl.systems/articles/open-weight-llm-gap-december-2026/) (HITL Systems)
- [Introducing Amazon Ergo](https://www.aboutamazon.com/amazon-ergo) (Amazon)
- [Open-weight LLMs are winning on cost, not benchmarks](https://ndthuan.com/open-weight-models-winning-on-cost/) (ndthuan.com)
- [NVIDIA's Nemotron Cascade 3 Puts Agentic Coding in a 3B-Active Open Model](https://devops.com/nvidias-nemotron-cascade-3-puts-agentic-coding-in-a-3b-active-open-model) (DevOps.com)
