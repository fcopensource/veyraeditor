---
title: Grafana releases Gavel-1, small open models that judge whether an AI agent did its job
description: Gavel-1 Flash (5B) and Nano (2B) are Apache-2.0 decision models that score AI agent sessions as fail, partial or pass. What they do, how they compare and how to run them.
date: 2026-12-13
category: Tech News
readingTime: 5
keywords: Grafana Gavel-1, Gavel-1 Flash, Gavel-1 Nano, LLM as a judge, AI agent evaluation, agent observability, open weights judge model, Grafana Cloud Agent Observability, Hugging Face grafanalabs
---

If you run AI agents in production, the hardest question is often the simplest one: did the agent actually do what the user asked? On December 10, Grafana Labs released Gavel-1, a family of small "decision models" built to answer exactly that. Two of the three models, Gavel-1 Flash and Gavel-1 Nano, are open weights under the Apache 2.0 license on Hugging Face, so you can run them on your own GPU.

## What Gavel-1 does

Gavel-1 reads a full agent session (user messages, agent replies, tool calls and tool results) and answers one question: "Did the agent do what the user asked?" Instead of free text, it returns probabilities for three outcomes: fail, partial and pass. Grafana describes the design simply: "It reads its input once and answers straight away, without thinking out loud first." That makes it much faster and cheaper than asking a large general-purpose model to act as a judge.

There are three models:

| Model | Size | Availability |
|---|---|---|
| Gavel-1 | Largest | Private Preview in Grafana Cloud only |
| Gavel-1 Flash | 5B | Open weights, Apache 2.0 |
| Gavel-1 Nano | 2B | Open weights, Apache 2.0 |

All three are LoRA fine-tunes that update under 2% of the base model's weights. Gavel-1 is built on Perplexity Decider 1.3, Flash on Decider Flash 1.3 and Nano on d3-nano. The training set was small: 455 synthetic sessions from 81 tasks, each with a known grade.

## How well it works

Grafana tested the models on JudgeBench, its own internal set of 538 sessions from 94 tasks, and compared them with Claude Haiku 5.5 as a judge:

- **Gavel-1:** overall score 88.2, against 66.0 for Haiku 5.5. On the hardest sessions the gap was 90.7 to 50.3.
- **Gavel-1 Flash:** level with Haiku 5.5 within test noise, at about 4% of the cost.
- **Speed:** about 1.1 seconds per session for Gavel-1, against 4.5 seconds for Haiku 5.5.

Grafana is open about the limits. JudgeBench uses made-up tasks, so you should test on your own labelled sessions. The probabilities are not well calibrated; in Grafana's words, "an 80% fail doesn't always mean an 80% failure rate." And the smallest model is not ready to gate anything on its own: "Nano is not yet reliable as a pass or fail decision model: it passes 45% of bad sessions."

The Flash model card adds more detail. Flash passed 27% of bad sessions and failed 9% of good ones in Grafana's tests, so the card says it should not be used as a standalone pass/fail gate. It was trained and tested mostly on English text sessions and was not tested on images.

## How to run it

The Flash model card gives the practical details:

- **Hardware:** a CUDA GPU with 24 GB of memory (Grafana's post says 12 GB for Nano). One session at the full 32,768-token context needs about 18 GiB in BF16.
- **Context:** inputs longer than 32,768 tokens raise a `LengthError`; nothing is silently truncated.
- **Speed:** a median of 338 ms for a session of about 11,000 tokens on one B200.
- **Software:** Python 3.12 or later. Install dependencies with `pip install -r requirements.txt`, then load the model with `Decider.from_pretrained(...)`.

Sessions are formatted one message per line, prefixed with `User:`, `Agent:` or `Tool:`, with a specific format for tool calls and results. The card asks you to use its instructions and criteria word for word, since the model was trained on them. The output maps `"0"` to fail, `"1"` to partial and `"2"` to pass, and a session counts as passed when the pass probability is at least 0.5.

One security note from the card: loading the model runs bundled Python code, so read it first and pin `revision=` to a commit you have reviewed. The card also says instructions inside session content are treated as evidence, but that this "is not a security boundary."

If you use Grafana Cloud, you can send self-hosted scores to Agent Observability as custom scores, choose Gavel-1 as the decision model in an eval once the Private Preview is enabled, or connect Flash and Nano through the Grafana MCP server.

## What it means for developers

**Cheap evaluation changes how often you evaluate.** When judging a session costs a fraction of a cent and takes about a second, you can score every production session instead of a small sample, and run judges in CI on every prompt change.

**Judges need judging.** Grafana's own numbers show that a small judge can wave through a noticeable share of bad sessions. Use these models to rank and triage, keep humans reviewing the borderline cases, and tune thresholds on your own labelled data. Grafana's advice: "Pick the biggest model you can run."

**Open weights help with privacy.** Agent transcripts often contain customer data, code and secrets. Running the judge on your own hardware keeps those transcripts inside your network. Our guide to [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai) covers the rest of that checklist.

## Sources

- [Introducing Gavel-1](https://grafana.com/blog/introducing-gavel-1/) (Grafana Labs)
- [Gavel-1 Flash model card](https://huggingface.co/grafanalabs/gavel-1-flash) (Hugging Face)
- [Gavel-1 collection](https://huggingface.co/collections/grafanalabs/gavel-1) (Hugging Face)
- [Judge task completion with Gavel-1](https://grafana.com/docs/grafana-cloud/observe-and-act/agent-observability/evaluate-and-improve/judge-task-completion-with-gavel-1) (Grafana docs)
