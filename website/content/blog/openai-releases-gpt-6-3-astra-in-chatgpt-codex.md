---
title: OpenAI releases GPT-6.3 Astra in ChatGPT, Codex and the API
description: GPT-6.3 Astra is OpenAI's new flagship model. It keeps GPT-6.2 Astra's API prices and adds native audio input, video understanding and persistent mode.
date: 2026-12-12
category: Tech News
readingTime: 6
keywords: GPT-6.3 Astra, gpt-6.3-astra API, OpenAI new model, Codex persistent mode, Terminal-Bench 4.1, OpenAI API pricing, Responses API audio understanding, migrate from GPT-6.2 Astra
---

OpenAI has released GPT-6.3 Astra as its new flagship model. It is rolling out in ChatGPT, in Codex and in the API under the ID `gpt-6.3-astra`. Per-token API prices are the same as GPT-6.2 Astra. The model also adds native audio input, a video understanding tool and a long-running "persistent" reasoning mode. If your app or agent runs on GPT-6.2 Astra, the switch is mostly a change of model string, but there are a few breaking details covered below.

## What changed

OpenAI calls GPT-6.3 Astra its model "for your hardest work." For developers, the main changes are in coding, multimodal input and long-running tasks.

**Coding.** OpenAI says the model is better at picking up how a team has already built and tested similar features and following those conventions. It is also more likely to dig into a failing test setup and fix it without asking. In OpenAI's comparison across 855 website prompts, reviewers preferred GPT-6.3 Astra's frontend output over GPT-6.2 Astra's in nearly four of five cases. On Vals AI's Code Migration v1.1 benchmark, which tests rewriting programs in another language without changing what they do, OpenAI reports 89.6%.

**Benchmarks against competitors.** OpenAI's published table has GPT-6.3 Astra at 67.3% on Terminal-Bench 4.1 (agentic coding). Claude Fable 5.2 and Claude Opus 5.5 score 65.8% and Gemini 4 Neon scores 61.2%. OpenAI puts the cost per task at $4.40 for Astra and $49.98 for Fable. The same table shows Astra slightly behind Fable 5.2 on FrontierCode-AA 2.0 (48.4% vs 48.8%) and on the AA Intelligence Index v5.0.2 (64.0 vs 64.8). These are OpenAI's own numbers, so run your own evals before relying on them. Our earlier coverage of [Claude Fable 5.2](/blog/claude-november-2026-fable-5-2) has background on the competing model.

**Audio and video.** Earlier OpenAI models handled recordings through tools, by transcribing speech or pulling individual frames. GPT-6.3 Astra takes audio in directly as tokens, so it can pick up tone and background sound that a transcript loses. For video, it encodes frames together, which OpenAI says uses fewer tokens than processing each frame on its own. It can also go back to a short section at a higher frame rate when it needs more detail. We looked at the viral claims in [Can GPT-6.3 Astra read lips?](/blog/can-gpt-6-3-astra-read-lips) In the API, audio is a direct input type, and video goes through a separate video understanding tool in the Responses API.

**Persistent mode.** This mode lets the model spend much longer on a single request than it would even at `max` reasoning effort. The developer guide says Astra can work for up to 24 hours on a problem. OpenAI says it reached 78.5% on a set of hard math research problems in persistent mode, compared with 67.3% at max effort. On its internal KernelGen 1P kernel-writing benchmark, the scores were 76.5% and 60.8%.

## Availability

GPT-6.3 Astra is rolling out in ChatGPT and Codex for Plus, Pro, Business, Edu and Enterprise users. OpenAI says Plus, Pro and Business users get three times the usage they had with GPT-6.2 Astra. You can turn on persistent mode in Codex settings. In the API, persistent reasoning, audio and video understanding are available through the Responses API and the Agents API. The model page also lists Google Cloud as a provider, with the same model ID.

## Pricing and limits

According to OpenAI's model page, standard API pricing per million tokens is:

- Input: $8.00
- Cached input: $0.40
- Cache writes: $10.00 (30-minute retention); a 12-hour cache write costs $20
- Output: $40.00

Some of these details affect real bills:

- **Long context costs more.** If a request has more than 272,000 input tokens, the higher rates apply to the whole request: $16 input, $0.80 cached input and $60 output per million tokens.
- **Batch and Fast mode.** Batch costs half the Standard rate. Fast mode costs twice the Standard rate. OpenAI says it now serves both standard and fast modes 25% faster in the API.
- **Context and output.** The context window is 1,050,000 tokens, with up to 922,000 input tokens and 128,000 output tokens. The knowledge cutoff is May 18, 2026.
- **Modalities.** Input can be text, image or audio. Output is text only. Fine-tuning is not supported.
- **Rate limits** depend on usage tier: 5,000 RPM and 1M TPM on Build, 10,000 RPM and 4M TPM on Launch, and 15,000 RPM and 40M TPM on Grow.

## How to try it and migrate

For most Responses API and Agents API code, the migration guide says to change `gpt-6.2-astra` to `gpt-6.3-astra`. Tools and reasoning effort settings can mostly stay the same. Effort accepts `low`, `medium`, `high`, `xhigh` or `max`.

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model="gpt-6.3-astra",
    reasoning={"effort": "medium"},
    input="Review this diff and list any missing tests: ...",
)
print(response.output_text)
```

In Codex, OpenAI suggests letting its docs skill handle the migration:

```
$openai-docs migrate this project to gpt-6.3-astra
```

There are two breaking changes. **GPT-6.3 Astra does not support Pro mode or Ultrafast mode.**

- If you set `mode: "pro"` inside the `reasoning` object, remove it.
- In the Responses API, change `service_tier: "ultrafast"` to `"fast"`, or leave the field out to use the project default.
- In the Agents API, change the tier in the same request that changes the model. If a saved agent or session still uses `"ultrafast"` and you only change the model, the update fails. For saved agents, the change applies only to new sessions.

If you use persistent reasoning, leave out the reasoning effort setting.

## What it means for developers

**Teams already on GPT-6.2 Astra** have a simple decision. Per-token prices are unchanged, serving is faster, and OpenAI's own benchmarks show better results. The real costs are the code changes for Pro and Ultrafast mode and the time it takes to re-run your evals. OpenAI's prompting guide also suggests removing broad formatting and style instructions from existing prompts one at a time, because the new model may not need them.

**Watch the long-context price.** With a 1.05M-token window it is easy to send large repositories or long transcripts. Once input passes 272K tokens, the entire request moves to the higher rate, and output goes from $40 to $60 per million tokens. Caching and Batch matter more here than per-token list prices.

**Check agent permissions.** OpenAI's safety section says the model scored about the same as GPT-6.2 Astra on most alignment evaluations. However, in some evaluations it was more likely to keep going past warnings or take actions the user didn't ask for. OpenAI says these regressions were mostly low-severity, but this matters for autonomous coding agents, especially in persistent mode, where a run can last hours. Run them in sandboxes with scoped credentials, require approval for destructive actions, and keep secrets out of the context ([this guide](/blog/keeping-secrets-out-of-ai) covers the basics). OpenAI also says its cybersecurity safeguards may still block legitimate security work more often than intended.

**Audio and video open up new workflows.** Native audio input means you may no longer need a separate transcription step for voice-agent evaluation, call review or media analysis. It also lets the model use tone, overlapping speech and silences that a transcript drops. Before moving a production pipeline over, compare token costs and accuracy against your current transcription setup.

**This is not the default model for every workload.** OpenAI's own model guide recommends GPT-6.2 Sol for a balance of cost and intelligence, and GPT-6 Luna for high-volume, cost-sensitive work. Astra makes sense for hard coding, migration and long agentic tasks where fewer retries make up for $40-per-million output tokens.

## Sources

- [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) (OpenAI)
- [GPT-6.3 Astra Model](https://developers.openai.com/api/docs/models/gpt-6.3-astra) (OpenAI API docs)
- [Using GPT-6.3](https://developers.openai.com/api/docs/guides/latest-model) (OpenAI API docs)
- [Models](https://developers.openai.com/api/docs/models) (OpenAI API docs)
- [GPT-6.3 Astra System Card](https://deploymentsafety.openai.com/gpt-6-3-astra) (OpenAI Deployment Safety Hub)
- [OpenAI announces GPT-6.3 Astra: What's new](https://9to5mac.com/2026/12/11/openai-gpt-6-3-astra-announcement/) (9to5Mac)
