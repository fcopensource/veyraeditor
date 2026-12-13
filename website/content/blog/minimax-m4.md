---
title: MiniMax M4 arrives with 1M-token context, low API prices and open weights promised soon
description: MiniMax M4 is a 2.74T-parameter multimodal MoE model with 66B active parameters, a 1M-token context and $0.80/$3.10 API pricing. Weights are promised after safety reviews.
date: 2026-12-13
category: Tech News
readingTime: 5
keywords: MiniMax M4, MiniMax-M4 API, MiniMax M4 pricing, MiniMax M4 open weights, MSA2 sparse attention, MFlashKV, MiniMax Code, M Plan, open-weight model December 2026
---

MiniMax has released M4, the new flagship model from the Shanghai-based lab. It is a natively multimodal mixture-of-experts model with 2.74 trillion total parameters, 66 billion active per token and a 1M-token context window. It is available now through the MiniMax API as `MiniMax-M4`, through the M Plan subscription and in MiniMax Code. MiniMax describes it as open-weight, but the weights themselves are not out yet: the company says it will publish them after internal and third-party safety evaluations, and hopes to finish "within the next few weeks."

## What was released

The announcement post calls M4 "the most intelligent model we have ever trained." It is also unusually frank about where the model stands. MiniMax says M4 "stands at the intelligence frontier of both Chinese and open-source models" on most tasks it tested, and in the same post admits that "a substantial gap remains compared with the very best overseas models."

Key facts from the announcement:

- **Size:** 2.74T total parameters, 66B active per token
- **Context:** 1M tokens
- **Modalities:** natively multimodal
- **API model name:** `MiniMax-M4`
- **Technical report:** published on GitHub at `MiniMax-AI/MiniMax-M4`

Most benchmark results in the post are shown as charts, so we are not repeating them here. One figure given in the text is a score of 38.2 on Posttrain Bench v1.2. As always with launch numbers, these are self-reported.

## Sparse attention and SSD offload

The most interesting part for engineers is how M4 handles long context on limited hardware. All 68 attention layers use a new design MiniMax calls MSA2 (MiniMax Sparse Attention 2). It combines KV-sharing multi-query attention, fine-grained block-sparse attention, compressed multi-head indexing and a two-layer lookahead that predicts which blocks will be needed next.

Compared with the previous version, MiniMax reports a 4x smaller per-token KV cache, 4.48x higher prefill throughput and 8x higher decoding throughput.

On top of that sits MFlashKV, which offloads most of the KV cache to SSDs during decoding and keeps only hot blocks and indices in HBM. The lookahead step lets the system load the next blocks while the previous layer is still computing, which MiniMax says hides the extra cost.

The model runs on Chinese accelerators: Huawei's 950DT and T-Head's Zhenwu M890 SuperNode. MiniMax claims that at 100 tokens per second of output, M4 on a 950DT delivers three times the throughput of Kimi K3.1 on an NVIDIA GB300, a chip it says has twice the HBM and far more compute. That comparison relies on third-party figures for Kimi, so treat it as a vendor claim until independent measurements appear.

## Pricing and access

API pricing per million tokens:

| Type | Price |
|---|---|
| Input | $0.80 |
| Output | $3.10 |
| Cached input | $0.05 |

For individual developers, MiniMax also sells the M Plan subscription. The launch post says it includes no 5-hour usage cap on the new model and a limited-time 2x off-peak bonus in MiniMax Code, the company's own coding agent.

To try it, create an account on the MiniMax API Platform, generate a key and call `MiniMax-M4`. The model overview in the platform docs lists it next to MiniMax's other models and links to the API guides for the endpoint formats.

## Cybersecurity capabilities are held back

One section of the announcement deserves attention. MiniMax says that during development M4 showed capabilities including breaking some peer-reviewed cryptographic schemes, finding previously unknown high-severity vulnerabilities in open-source code and chaining vulnerabilities to escape sandboxes. In response, the company has "attenuated certain cybersecurity capabilities" in the public model and says it "will separately offer a dedicated Cyber edition to compliant security research institutions."

This matters for two reasons. First, if you use models for security work such as code auditing, the public M4 may intentionally underperform on some of those tasks. Second, it is another sign that labs are starting to release different versions of the same model to different audiences.

## How it was trained

MiniMax shares some training details. Reinforcement learning used about 20% of pre-training compute, and the company plans to raise that share to 50% in later versions. It trained specialist models across 28 domains and merged them into one. It also used early versions of M4 to help build RL data, run fine-tuning and monitor training, spending about 15% of post-training R&D compute that way.

The showcase section claims M4 built a web browser from scratch in Rust, about 120,000 lines over more than 4,000 tool calls, with its own JavaScript engine. It is a striking demo, but a demo is not a benchmark, so judge the model on your own tasks.

## What it means for developers

**Cheap long-context work.** At $0.80 in and $3.10 out, with cheap cache reads, M4 is priced for agent loops and large-repository tasks where input tokens dominate. If your workloads re-send the same context, the $0.05 cached rate is the number to watch.

**Open weights are a promise, not a fact yet.** Teams that need to self-host should wait for the actual release and its license before planning around it. Even when the weights arrive, a 2.74T model is a data-centre deployment, not a laptop one.

**Test before you switch.** MiniMax itself says it trails the best closed models. For many tasks that will not matter at this price, but run your own evals on real prompts first.

If you plan to point any hosted model at your codebase, our guide to [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai) is a good checklist.

## Sources

- [MiniMax M4: The Intelligence Frontier Under Compute Constraints](https://www.minimax.io/blog/m4) (MiniMax)
- [MiniMax models overview](https://platform.minimax.io/docs/guides/models-intro) (MiniMax API Platform)
- [MiniMax-M4 technical report](https://github.com/MiniMax-AI/MiniMax-M4) (GitHub)
