---
title: Meta's Muse Glimmer 1.5: a 30B coding model you can run on your own machine
description: Muse Glimmer 1.5 is a 30B open-weight model with a 1M-token context and an Apache 2.0 license. See the hardware you need, the benchmarks and how to run it.
date: 2026-12-21
category: Tech News
keywords: Muse Glimmer 1.5, Meta open weight model, run Muse Glimmer locally, Muse Glimmer 1.5 hardware requirements, local coding model, Muse Glimmer 1.5 benchmarks, Apache 2.0 LLM, 24GB GPU LLM
---

**Muse Glimmer 1.5 is a new open-weight model from Meta, built for coding and agent work on a single consumer GPU or a Mac.** Meta released it on December 18, 2026, under the Apache 2.0 license. It has 30 billion parameters, reads text, images and video, and supports a context window of 1 million tokens.

The appeal is simple: your code can stay on your machine, and there is no bill per token.

## The key facts

| | Muse Glimmer 1.5 |
|---|---|
| Size | About 30B parameters, dense |
| Context window | 1M+ tokens |
| Input | Text, images and video (no audio) |
| Output | Text |
| License | Apache 2.0 |
| Knowledge cutoff | February 28, 2026 |
| Reasoning effort | low, medium, high, xhigh (default) |

## What hardware do you need?

Meta publishes two 4-bit versions. INT4 is for Apple silicon, AMD, Intel and older NVIDIA cards. NVFP4 is for newer NVIDIA cards, such as the RTX 50 series.

With the full 1M-token context, the weights and cache take about 22 GiB. Add roughly 2.5 to 3.5 GiB for runtime buffers. In practice, according to Meta:

- **24 GB GPU** (such as an RTX 4090): fits a 512K context, or 1M if the vision encoder is moved to the CPU.
- **32 GB Mac or GPU** (such as an RTX 5090): enough for the full 1M context.

Meta measured about 259 tokens per second on an RTX 5090 and about 56 on an Apple M5 Max. The RTX figure is for a very short prompt of 128 tokens. Expect lower speeds with a large codebase in context.

## How good is it?

Artificial Analysis combines many tests into one Intelligence Index. These are the scores shown on Meta's model card:

| Model | Intelligence Index v5.0.2 |
|---|---|
| **Muse Glimmer 1.5** | **34** |
| Qwen4-35B-A3B | 25 |
| Inkling 2 Mini | 20 |
| Qwen 3.8-27B | 20 |
| Muse Glimmer 1.0 | 6 |

The card also lists 74.1 on DeepSWE v1.1, a software engineering test. Glimmer 1.5 was tested at its highest reasoning setting, `xhigh`, which also makes it think for longer. If you lower the effort for speed, don't expect the same scores.

For more on the closest rival by size, see [our Qwen4-35B-A3B report](/blog/qwen4-35b-a3b-open-weights).

## How to run it

Meta's own tool, `muse-inference`, is the shortest route. It needs Python 3.11 or newer, plus one of these:

- macOS 26.2 or newer on Apple silicon
- Linux with a supported NVIDIA or AMD GPU

On a Mac or an NVIDIA machine, with [uv](https://docs.astral.sh/uv/) installed:

```bash
uv venv --python 3.12 .venv
source .venv/bin/activate
uv pip install muse-inference
muse-inference pull glimmer_1_5
muse-inference serve
```

AMD users need to install a separate wheel from the project's GitHub releases. The default download on Mac and NVIDIA is text-only, and the project's README lists the versions that accept images.

You can also serve the full-precision model with vLLM:

```bash
vllm serve "meta-models/Muse-Glimmer-1.5-30B"
```

The model card links to a temporary setup guide for use until other engines support the model natively. If vLLM fails to load it, check that guide first.

## No suitable hardware?

The model is also on OpenRouter. On December 21 it was listed at $0.30 per million input tokens and $1.20 per million output tokens. That is a cheap way to test it on your own tasks before buying a GPU. Your prompts do leave your machine that way.

## The limits to know about

- **It can be wrong.** Meta warns about inaccurate answers, and about errors that build up over many steps in unfamiliar situations.
- **Smaller versions can differ.** The 4-bit models may behave differently from the full model in edge cases.
- **Safeguards can be removed.** Meta says fine-tuning can weaken them, so add your own checks if you ship a modified version.
- **Keep a person in the loop.** Meta recommends this for actions that can't be undone.

## What it means for developers

Local models have often meant a trade: more privacy, weaker results. This release narrows that gap for people who already own a 24 or 32 GB machine.

It is a good fit if you work with code that can't go to a cloud service, or run many small agent jobs where costs add up. It is less useful on a 16 GB laptop, where the 4-bit version won't fit in memory.

Try it on three real tasks from your own backlog before you switch. A benchmark can't tell you how a model handles your codebase.

## Sources

- [Muse Glimmer 1.5: Pushing the Frontier of Local Agentic Models](https://research.meta.ai/blog/muse-glimmer-1-5) (Meta)
- [Muse Glimmer 1.5 30B model card](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B) (Meta, on Hugging Face)
- [muse-inference](https://github.com/meta-models/muse-inference) (Meta, on GitHub)
- [Muse Glimmer 1.5](https://openrouter.ai/meta/muse-glimmer-1.5) (OpenRouter)
