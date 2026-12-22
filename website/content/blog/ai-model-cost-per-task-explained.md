---
title: How efficient is an AI model? Cost per task vs price per token, explained
description: The cheapest model per token is often not the cheapest per job. A plain guide to measuring AI model efficiency, with December 2026 examples and a simple script to track cost per finished task.
date: 2026-12-23
category: Guides
keywords: AI model efficiency, cost per task, price per token, LLM cost, reasoning tokens cost, cheapest AI model, AI API cost calculator, prompt caching savings, measure LLM cost, December 2026 AI models
---

**An AI model's efficiency is how much useful work you get for each dollar and each second, not its price per token.** A model with cheap tokens can still be expensive if it uses a lot of them, gets the answer wrong, or needs three tries.

December 2026 has given us a perfect example, so let's start there.

## The example: half the price, but more per task

Claude Opus 5.6 costs **$4 / $20** per million input and output tokens. GPT-6.3 Astra costs **$8 / $40**. Opus is half the price.

Yet at maximum effort, on the Artificial Analysis test suite, Opus 5.6 cost about **$11.56 per task** and Astra about **$8.06**. Why? Opus used roughly 199,000 output tokens per task, and Astra about 53,000.

We compare the two in detail in [Claude Opus 5.6 vs GPT-6.3 Astra](/blog/claude-opus-5-6-vs-gpt-6-3-astra-cost).

## The formula

Cost per task is simple:

```
cost per task = (input tokens × input price) + (output tokens × output price)
```

Then the number that really matters:

```
cost per finished task = total cost of all attempts ÷ tasks that actually passed
```

A model that is twice as cheap but only passes half as often costs the same per finished task.

## Five things that change the real cost

### 1. Reasoning tokens

Thinking models write out their reasoning before answering. Those tokens are billed as output, which is the expensive side. More effort means more thinking, and usually a better answer, but not always enough better to be worth it.

### 2. Effort settings

Most frontier models now let you pick an effort level. This is the biggest lever you have. Opus 5.6 reaches Astra's best score at High effort for about $2.20 per task, compared with $11.56 at Max. Claude Sonnet 5.6 drops from 59 to about 49 on the same index going from Max to its default medium effort.

**Rule of thumb:** start at the default, and only raise the effort for task types where you can see it helps.

### 3. Caching

Coding agents and chat apps send the same system prompt and files again and again. Cached input is much cheaper. A few December examples:

| Model | Input | Cached input |
|---|---|---|
| Kimi K3.2 Flash (reported) | $0.30 | $0.006 |
| Amazon Ergo (Bedrock) | $1.00 | $0.03 |
| Mistral 5 Flash | $0.21 | $0.025 |

If most of your input is repeated, the cached price matters more than the headline price. Put the parts that don't change, like instructions and reference files, at the start of the prompt, so the cache can reuse them.

### 4. Retries and failures

An agent that goes in circles burns tokens. Track how often a model finishes a task without help, not just how much each call costs.

### 5. Speed

Time costs money too. A model that is 3× faster lets your team or your pipeline do more in a day. A small model like [NVIDIA's Cascade-3](/blog/nemotron-labs-cascade-3), with only about 3B active parameters, can be the more efficient choice for simple jobs even if a bigger model scores higher.

## Measure it yourself in 30 lines

Most APIs return token counts with every response. Log them, and compute cost per finished task. Here is a small Python sketch:

```python
import csv

PRICES = {  # USD per 1M tokens: (input, cached input, output)
    "claude-opus-5-6":   (4.00, 0.40, 20.00),
    "claude-sonnet-5-6": (2.00, 0.20, 10.00),
}

def call_cost(model, input_tokens, cached_tokens, output_tokens):
    p_in, p_cache, p_out = PRICES[model]
    fresh = input_tokens - cached_tokens
    return (fresh * p_in + cached_tokens * p_cache + output_tokens * p_out) / 1_000_000

def report(log_file):
    totals = {}
    with open(log_file) as f:
        for row in csv.DictReader(f):  # columns: model,task_id,input,cached,output,passed
            t = totals.setdefault(row["model"], {"cost": 0.0, "passed": set()})
            t["cost"] += call_cost(row["model"], int(row["input"]), int(row["cached"]), int(row["output"]))
            if row["passed"] == "1":
                t["passed"].add(row["task_id"])
    for model, t in totals.items():
        n = len(t["passed"])
        print(f"{model}: ${t['cost']:.2f} total, {n} passed, "
              f"${t['cost'] / n:.3f} per finished task" if n else f"{model}: nothing passed")

report("runs.csv")
```

The cached prices above are placeholders. Copy the real ones from each provider's pricing page, because caching discounts differ between vendors.

## A simple process

1. Pick **20 to 50 real tasks** from your own work, with a clear pass or fail.
2. Run each candidate model at **two effort levels**.
3. Log tokens, time and pass or fail for every call.
4. Compare **cost per finished task** and **time per finished task**.
5. Re-run when a new model comes out. This month alone brought [Kimi K3.2 Flash](/blog/kimi-k3-2-flash), Opus 5.6 and Sonnet 5.6.

## Sources

- [Claude Opus 5.6 vs GPT-6.3 Astra comparison](https://artificialanalysis.ai/models/comparisons/claude-opus-5-6-vs-gpt-6-3-astra) (Artificial Analysis)
- [Claude Opus 5.6 and Sonnet 5.6: Prices, Gains and Limits](https://www.digitalapplied.com/blog/claude-opus-5-6-sonnet-5-6-pricing-benchmarks) (Digital Applied)
- [Moonshot AI launches Kimi K3.2 Flash with 1M context](https://www.testingcatalog.com/moonshot-ai-launches-kimi-k3-2-flash-with-1m-context/) (TestingCatalog)
- [Self-Hosted LLM Cost: Price Overnight Runs per Finished Task](https://automater.ai/intel/free-open-weights-cost-per-task/) (Automater)
