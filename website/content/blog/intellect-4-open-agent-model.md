---
title: INTELLECT-4: an open agent model that works by writing Python
description: Prime Intellect's INTELLECT-4 is a 284B open-weight model with an MIT license, made for long agent jobs. We cover the benchmarks, the price and how to try it.
date: 2026-12-21
category: Tech News
keywords: INTELLECT-4, Prime Intellect, open source agent model, recursive language model, INTELLECT-4 benchmarks, INTELLECT-4 pricing, Prime Agent, INTELLECT-4 vLLM, MIT license LLM
---

**INTELLECT-4 is a new open-weight model from Prime Intellect, trained for agent jobs that run for a long time.** It was released on December 18, 2026, under the MIT license. It has 284 billion parameters, but only 13 billion are active at once, which helps keep it cheap to run.

What sets it apart is how it works. Most agents call one tool, read the result, then call the next. INTELLECT-4 writes Python that calls the tools for it.

## What is a recursive language model?

Prime Intellect calls INTELLECT-4 a "recursive language model", or RLM. In plain terms, the model has a Python session that stays open while it works. In that session it can:

1. **Call tools from code**, so one step can loop over many files.
2. **Compact its own context**, to keep going past its 1M-token window.
3. **Hand smaller tasks to sub-agents** and use their answers.

Think of searching 200 log files. A normal agent might make 200 tool calls and read every result. An RLM can write one loop and read only the lines that matter.

## How it was built

Prime Intellect didn't start from zero. It took DeepSeek-V4-Flash-Base and did all the later training itself. The reinforcement learning stage ran for 9.5 days on 456 NVIDIA B200 GPUs.

The company also shares the software behind it: `prime-rl` for training, `verifiers` for building test environments, and Prime Agent, the tool the model was trained to work in.

## The benchmarks, including the losses

These are some of the results Prime Intellect published. Higher is better.

| Benchmark | INTELLECT-4 | GLM-5.3 Flash | DeepSeek-V4-Flash-0731 | Inkling 2 Small |
|---|---|---|---|---|
| DeepSWE 1.1 | 58.0 | 63.7 | 54.4 | **72.1** |
| Terminal-Bench 2.1 | 81.0 | **84.3** | 82.7 | 81.3 |
| SWE-sweep | **2.35** | 0.76 | 0.47 | 2.24 |
| AutomationBench v1.0.6 | **74.5** | 70.0 | 65.3 | 64.1 |

The pattern is clear. It leads on automation, but it is not the best of the group on DeepSWE or Terminal-Bench, two well-known coding tests.

Two details matter when you read this table:

- **The tools differ.** INTELLECT-4 ran in the RLM setup it was trained for. The other models ran in other agent tools, such as Claude Code and Pi. So the table compares model and tool together.
- **The scores have mixed origins.** Prime Intellect used whichever was higher: the published score or its own result.

The fairest comparison is with DeepSeek-V4-Flash-0731, because both share the same base model. INTELLECT-4 wins three of these four rows and loses Terminal-Bench by 1.7 points.

## What it costs

On December 21, OpenRouter listed INTELLECT-4 at **$0.10 per million input tokens and $0.40 per million output tokens**. There is also a free version. Check the provider's data policy before sending private code to it.

## How to try it

### The easy way: Prime Agent

This is what Prime Intellect recommends. On macOS or Linux, run it inside your project:

```bash
curl -fsSL https://app.primeintellect.ai/prime-agent/install.sh | sh
prime-agent
```

This pipes a script from the internet into your shell. Open the link and read the script first if you are on a work machine.

### Through an API

Prime Inference is compatible with the OpenAI format:

```bash
curl https://api.pinference.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $PRIME_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "PrimeIntellect/INTELLECT-4",
    "messages": [{"role": "user", "content": "Explain what a race condition is."}],
    "reasoning_effort": "high"
  }'
```

The effort can be `low`, `high` or `max`. The default is `max`.

### On your own servers

The example in the model card splits the model across four GPUs with vLLM. For now you need a nightly build of vLLM, with full support expected in version 0.37.0. This is a job for a server, not a laptop.

## The limits

- **Text only.** It can't look at screenshots or designs.
- **No standard chat template.** Tools that expect a Jinja template need extra work. Prime Intellect provides its own `renderers` library instead.
- **The model card isn't finished.** It still had a few "TODO" notes when we read it.

## What it means for developers

INTELLECT-4 is worth a test if you automate long, repetitive work: sorting tickets, checking many repositories or processing piles of documents. The price makes experiments cheap, and the MIT license is about as permissive as they come.

If you mainly want help writing code, the published scores point to stronger options, including some in the table above. Because it runs the code it writes, start it in a container or a throwaway copy of your project, without production credentials.

For another low-cost open model, read our post on [DeepSeek V4.1 Flash](/blog/deepseek-v4-1-flash-1214).

## Sources

- [INTELLECT-4](https://www.primeintellect.ai/blog/intellect-4) (Prime Intellect)
- [INTELLECT-4 model card](https://huggingface.co/PrimeIntellect/INTELLECT-4) (Prime Intellect, on Hugging Face)
- [Prime Agent](https://github.com/PrimeIntellect-ai/prime-agent) (Prime Intellect, on GitHub)
- [INTELLECT-4](https://openrouter.ai/prime-intellect/intellect-4) (OpenRouter)
