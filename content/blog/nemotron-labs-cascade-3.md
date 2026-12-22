---
title: Nemotron-Labs Cascade-3: NVIDIA's open coding model with only 3B active parameters
description: NVIDIA's Cascade-3 is a 30B open-weight coding agent model that uses about 3B parameters per token. Benchmarks, hardware needs, the license and how to serve it with vLLM.
date: 2026-12-23
category: Tech News
keywords: Nemotron-Labs Cascade-3, NVIDIA Cascade 3, Nemotron Cascade, open source coding model, 3B active parameters, Terminal Bench 2.1, Mamba MoE, vLLM coding model, OpenMDW license
---

**Nemotron-Labs Cascade-3 is NVIDIA's new open-weight model for coding agents.** It was released on December 18, 2026. It has about 31.6 billion parameters in total, but only around 3 billion do work for each token. That makes it fast and cheap to run for its size.

## Why "3B active" matters

Cascade-3 is a mixture-of-experts model. Each token is sent to a few small "expert" parts of the network instead of the whole thing. Two numbers describe it:

- **Total parameters (about 31.6B)** decide how much memory you need to load it.
- **Active parameters (about 3B)** decide how much work each token takes, and so how fast it runs.

So you still need room for the full model, but once loaded it answers about as fast as a 3B model.

It also mixes three kinds of layers: Mamba layers, mixture-of-experts layers and standard attention layers. Mamba layers handle long inputs cheaply, which helps with its 1-million-token context window.

## How it was trained

NVIDIA started from its own Nemotron-3-Nano-30B-A3B base model, the same base as Cascade-2. It then used reinforcement learning across many domains and "on-policy distillation", where the model learns from a stronger teacher while it works. NVIDIA says it used nearly 1 million environments and tasks for agentic coding.

The full technical report has not been published yet.

## The benchmarks

These are NVIDIA's own numbers. Independent results are not out yet.

| Benchmark | Cascade-3 |
|---|---|
| Terminal-Bench 2.1 | 85.3 |
| SWE-bench Verified | 75.7 |
| CyberGym | 74.5 |
| Humanity's Last Exam (no tools) | 15.4 |

The pattern is clear: very strong on agentic coding and terminal work, weak on broad expert knowledge. That is the trade-off you expect from a small, specialised model.

## What hardware you need

In bf16 the weights are about 63 GB. That means an 80 GB data-centre GPU such as an H100, or a workstation with a lot of unified memory. Quantised versions will make it fit smaller cards, at some cost in quality.

NVIDIA lists vLLM 0.25.1 or later for serving:

```bash
pip install "vllm>=0.25.1"
vllm serve <repo-from-the-model-card> --max-model-len 131072
```

Replace the placeholder with the Hugging Face repository name from NVIDIA's model card, and use the settings it recommends. Start with a shorter context length like the one above; a full 1M-token context needs much more memory.

## The license

Cascade-3 ships under **OpenMDW 1.1**. In short, you must keep the license text and attribution notices when you redistribute it. That is close to permissive licenses like MIT, but read the text before building a product on it.

## Who should try it

- **Teams that want a self-hosted coding agent** without a huge GPU bill.
- **Anyone building tools that run many agents in parallel**, where speed per token matters more than top accuracy.

If you want the strongest open model regardless of size, look at our [best open-weight models](/blog/best-open-weight-models-december-2026) roundup.

## Sources

- [NVIDIA's Nemotron Cascade 3 Puts Agentic Coding in a 3B-Active Open Model](https://devops.com/nvidias-nemotron-cascade-3-puts-agentic-coding-in-a-3b-active-open-model) (DevOps.com)
- [Nemotron-Labs Cascade-3: NVIDIA's Open Model for Agentic Coding](https://neurohive.io/en/news/nemotron-labs-cascade-3-nvidia-open-coding-model/) (Neurohive)
- [NVIDIA Nemotron-Labs Cascade-3 Is Live: 30B Open Coding Model, 3B Active and the 63GB Hardware Math](https://dev.to/paullovelace/nvidia-nemotron-labs-cascade-3-is-live-30b-open-coding-model-3b-active-and-the-63gb-hardware-math-eme) (DEV Community)
- [Nemotron](https://en.wikipedia.org/wiki/Nemotron) (Wikipedia)
