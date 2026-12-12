---
title: Qwen4-35B-A3B is Alibaba's first open-weight Qwen4 model
description: Qwen4-35B-A3B is an Apache-2.0 multimodal MoE model with a 1M-token context, adjustable reasoning and day-one support in vLLM, SGLang and llama.cpp.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Qwen4-35B-A3B, Qwen4 open weights, Qwen4 Hugging Face, qwen4-35b-a3b API, Qwen4 vLLM, Qwen4 GGUF llama.cpp, open-weight model December 2026, Alibaba Qwen4
---

Alibaba's Qwen team has published Qwen4-35B-A3B, the first Qwen4 model with downloadable weights. It is a mixture-of-experts model that takes text, images and video, has a native 1M-token context window, and ships under the Apache-2.0 license. Only a few billion parameters are active per token, so it is a realistic option for teams that want a capable model they can run on their own hardware, with quantized builds for laptops.

## What was released

Hugging Face's launch post is dated December 4, and the model card notes an update on December 7 that improved generation speed through the multi-token prediction (MTP) module without changing the main weights.

The parameter count needs a little explanation. The model card lists 35B total parameters with 3B activated per token, plus a 20B n-gram embedding table and a 2B MTP module. Hugging Face's blog post rounds this differently, putting the active count at about 3.8B and the total at roughly 56B once the embeddings are included. Either way, per-token compute is closer to that of a small dense model than a 35B one.

Checkpoints are available in BF16 and FP8, plus GGUF quantizations (Q4_K_M, Q6_K and Q8_0) and an MLX build for Apple Silicon.

## Architecture

Qwen4 uses a hybrid design rather than a plain transformer stack. The 40 layers follow a repeating pattern of three Gated DeltaNet layers (a linear-attention variant) followed by one Qwen Sparse Attention layer, with a mixture-of-experts block after each. There are 256 experts; each token is routed to 8 of them plus one shared expert.

Two other details stand out:

- **N-gram embeddings.** A 10-million-entry table of bigram and trigram embeddings is injected at layer 2. This is where most of the extra parameters live.
- **Multi-token prediction.** A single MTP layer can draft future tokens for speculative decoding. Hugging Face reports a 22% generation speedup in llama.cpp with three draft tokens on an Apple M5 using the Q4 quant.

The model is natively multimodal. It accepts image and video input through an OpenAI-compatible Chat Completions API when served with vLLM or SGLang, and outputs text.

## Reasoning modes

Thinking is on by default. You control it with `reasoning_effort`, which accepts `xhigh`, `high` (the default), `low` and `off`. Setting `enable_thinking=False` is the same as `off`. The model card recommends different sampling settings for each mode: temperature 1.0 and top_p 0.95 with thinking on, and temperature 0.7, top_p 0.80 and a presence penalty of 1.5 with thinking off. It suggests allowing up to 262,144 tokens for reasoning and 131,072 for the final answer on hard tasks, which is a reminder to set your client timeouts generously.

## Benchmarks

The headline benchmark chart on the model card is an image, so not every number is available as text. The scores that are listed include:

- GPQA Diamond: 86.9
- Deep SWE: 61.8
- Terminal-Bench 4.1: 21.2

Hugging Face describes the model as "comparable to the much larger Qwen 3.8 Flash Next" and ahead of it on some tasks. The Terminal-Bench figure is a useful reality check: this is a strong small model for reasoning and multimodal work, but it is not a replacement for frontier models on long agentic coding runs.

On throughput, Hugging Face measured about 330 tokens per second for a single request on one H200 with vLLM in BF16, and about 2,660 tokens per second across 64 concurrent requests. SGLang came in at about 260 and 2,180 tokens per second respectively.

## How to run it

The model card gives one-line commands for the main inference servers:

```bash
pip install vllm
vllm serve "Qwen/Qwen4-35B-A3B"
```

For local use, the Hugging Face post shows llama.cpp pulling the GGUF build directly:

```bash
llama serve -hf ggml-org/Qwen4-35B-A3B-GGUF:Q6_K
```

The model card also lists Ollama, Docker Model Runner, unsloth and mlx-vlm. One quirk: the Qwen4 tokenizer needs `trust_remote_code=True` and the `tiktoken` package. A Jinja chat template is included for compatibility, but the card warns it can produce different token IDs, so use the official tokenizer when exact tokenization matters.

## Hosted pricing

If you would rather not host it, Alibaba serves the same model on Qwen Cloud as `qwen4-35b-a3b`. The listed price is $0.06 per million input tokens and $0.36 per million output tokens, with implicit cache reads at $0.003. Batch requests cost half the real-time rate. The hosted version supports function calling, structured JSON output, web search and context caching, with up to 128K output tokens (256K in thinking mode).

## What it means for developers

**A credible default for self-hosting.** A permissive license, a 1M-token context, vision and video input, and a single-GPU footprint in BF16 cover a lot of internal use cases: document processing, code review bots, support triage and RAG over large corpora. Because only a few billion parameters are active per token, serving costs scale more like a small model's, although you still need memory for the full weights.

**Hybrid attention is now mainstream.** Pure transformer stacks are giving way to mixes of linear attention and sparse attention, which is how models like this reach 1M tokens without huge KV caches. The practical consequence is that support in inference engines matters more. vLLM and SGLang ship dedicated `qwen4` Docker images, and older builds of your usual tools may not load the model at all, so pin versions and test before you upgrade a production server.

**Budget for reasoning tokens.** The default `high` effort can produce very long thinking traces. For latency-sensitive endpoints such as autocomplete or classification, test with `low` or `off`, and use the non-thinking sampling settings from the card.

**Fine-tuning is part of the pitch.** Hugging Face's post includes a TRL recipe that trains a LoRA adapter with GRPO for security alert triage on two H200s. Its own small experiment moved the model from 4 to 6 out of 12 held-out tasks, then down to 3 with more training, which shows why you need a held-out eval before shipping any tuned adapter.

If you plan to point a local model at your codebase, our guide to [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai) still applies when the model runs on your own machine.

## Sources

- [Qwen/Qwen4-35B-A3B model card](https://huggingface.co/Qwen/Qwen4-35B-A3B) (Qwen, Hugging Face)
- [Qwen4-35B-A3B model overview](https://www.qwencloud.com/models/qwen4-35b-a3b) (Qwen Cloud)
- [Qwen4-35B-A3B launch post](https://huggingface.co/blog/qwen4) (Hugging Face)
