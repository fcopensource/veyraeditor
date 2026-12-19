---
title: Best AI models for coding in December 2026, ranked
description: The best AI models for coding in December 2026, ranked by Terminal-Bench 4.1, vendor coding benchmarks, cost per task and token price, with open-weight picks.
date: 2026-12-18
category: Tech News
readingTime: 9
keywords: best AI model for coding, best AI for coding December 2026, best LLM for coding 2026, AI coding model ranking, Terminal-Bench 4.1 leaderboard, best open-weight coding model, cheapest AI model for coding, GPT-6.3 Astra vs Claude Fable 5.2
---

Picking the best AI model for coding got harder this month. OpenAI shipped GPT-6.3 Astra on December 11, Anthropic's Claude Fable 5.2 is barely a month old, Google now has three Gemini 4 text models, and open-weight models such as Kimi K3.1 Pro are close behind the closed ones on some agentic coding tests. This ranking uses an independent leaderboard first, then each vendor's published numbers and API pricing, so you can see which model fits your budget and your kind of work.

## Quick summary

| Rank | Model | Terminal-Bench 4.1 (Vals AI) | Cost per test (Vals AI) | API price per 1M tokens (input / output) | Context window |
|---|---|---|---|---|---|
| 1 | GPT-6.3 Astra | 71.72% | $5.53 | $8 / $40 | 1.05M |
| 2 | Claude Fable 5.2 | 66.16% | $14.56 | $8 / $40 | 1M |
| 3 | Gemini 4 Neon | 63.64% | $6.42 | $3 / $15 | 1M |
| 4 | Gemini 4 Carbon | 64.14% | $7.45 | $4 / $20 | 1M |
| 5 | Kimi K3.1 Pro (open weights) | 64.14% | $4.57 | not verified | 1M |
| 6 | Claude Sonnet 5.5 | 63.64% | $10.75 | $2 / $10 | 1M |
| 7 | Claude Opus 5.5 | 62.12% | $13.48 | $4 / $20 | 1M |
| 8 | GPT-6.2 Sol | 58.08% | $1.13 | $2 / $10 | 1.05M |
| 9 | DeepSeek V4.1 Flash 1214 (open weights) | 44.95% | $0.68 | $0.30 / $1.20 (peak) | 1M |
| 10 | Grok 4.7 | not listed | not listed | $2 / $6 | 500K |

Terminal-Bench scores and cost per test come from the Vals AI leaderboard as of December 14, 2026. Prices are standard list prices from each vendor's documentation.

## How we ranked

We used four inputs, in this order of weight:

1. **Independent agentic coding results.** Vals AI's Terminal-Bench 4.1 leaderboard runs every model through the same harness (Mini-SWE-agent) and publishes accuracy, cost per test and time per test. Running every model the same way is what makes the comparison fair. According to Snorkel AI, Terminal-Bench 4.1 keeps the same 66 tasks as 4.0 and tightens the verifiers that check each result.
2. **Vendor-reported coding benchmarks**, such as FrontierCode 2.0 and FrontierSWE v2. These are useful, but each lab picks its own settings, so we treat them as supporting evidence.
3. **The Artificial Analysis Intelligence Index v5.0.2**, as a general check on reasoning ability and cost per task.
4. **Price per token, cost per task and context window**, because a model you can't afford to run in a loop is not the best choice for most teams.

The ranking is not purely by score. Where two models are close, the cheaper or more practical one moves up. Rankings reflect published benchmarks and pricing as of December 2026, and they will change as new models ship.

## 1. GPT-6.3 Astra (OpenAI)

**Best for:** long agentic coding runs, code migration and teams that want top results at a mid-range cost per task.

GPT-6.3 Astra leads the independent Terminal-Bench 4.1 board at 71.72%, more than five points ahead of second place, at $5.53 per test. In OpenAI's own table it also leads on Vals Code Migration v1.1 (89.6%), while trailing Claude Fable 5.2 slightly on FrontierCode-AA 2.0 (48.4% vs 48.8%). Artificial Analysis lists the Max setting at 64 on its Intelligence Index, one point behind Fable 5.2, at $6.13 per task against Fable's $26.54.

The list price is $8 per million input tokens and $40 per million output, but requests with more than 272,000 input tokens are billed at a higher rate for the whole request. The context window is 1,050,000 tokens. We covered the launch, the new persistent mode and the breaking API changes in [our GPT-6.3 Astra article](/blog/openai-releases-gpt-6-3-astra-in-chatgpt-codex).

## 2. Claude Fable 5.2 (Anthropic)

**Best for:** the hardest reasoning-heavy engineering work, where accuracy matters more than cost.

Fable 5.2 is second on Vals AI's Terminal-Bench 4.1 board at 66.16%, and first on the Artificial Analysis Intelligence Index at 65. Anthropic reports 49.1% on FrontierCode 2.0 at xhigh effort, which it calls "the highest score of any released model we've tested," and 69.9% on FrontierSWE v2, ahead of GPT-6 Astra (65.5%) and Gemini 4 Carbon (61.2%) in its table. Those comparisons predate GPT-6.3 Astra.

The catch is cost. On Vals AI it costs $14.56 per test and takes about 55 minutes per test, against $5.53 and about 33 minutes for GPT-6.3 Astra. Token prices match Astra at $8 / $40, but Claude's 1M context has no long-context surcharge, and cache reads cost only $0.20 per million. For background and the breaking changes, see [our Fable 5.2 coverage](/blog/claude-november-2026-fable-5-2). To choose within the Claude family, see [the latest Claude models compared](/blog/latest-claude-models-compared).

## 3. Gemini 4 Neon (Google)

**Best for:** strong agentic coding at a lower price than the top two.

Neon is Google's newest Gemini 4 text model, released November 18. It scores 63.64% on Vals AI's Terminal-Bench 4.1 at $6.42 per test, and Artificial Analysis ranks the xhigh setting third on its Intelligence Index (62). Google's own launch post reports 65.2% on Terminal-Bench 4.1, 46.2% on FrontierCode 2.0 and 58.6 on the Artificial Analysis Coding Agent Index, which it ranks first.

At $3 / $15 per million tokens it is the cheapest of the frontier-tier models here, with a 1M-token context. Note that Gemini 4 cache writes start costing 1.25x the input rate on January 12; our [Gemini API December roundup](/blog/gemini-api-december-2026-changes) explains how to opt out.

## 4. Gemini 4 Carbon (Google)

**Best for:** teams already on Google Cloud that want Google's strongest reasoning model.

Google describes Carbon as its strongest reasoning model. It edges Neon on Terminal-Bench 4.1 (64.14%) but costs more per test ($7.45) and per token ($4 / $20 since its introductory pricing ended on November 30). Anthropic's comparison table puts Carbon at 41.1% on FrontierCode 2.0 at medium effort. For most coding work, Neon gives similar results for less, which is why Carbon ranks below it here.

## 5. Kimi K3.1 Pro (Moonshot AI, open weights)

**Best for:** teams that need open weights without giving up much on agentic coding.

Kimi K3.1 Pro ties Gemini 4 Carbon at 64.14% on Vals AI's Terminal-Bench 4.1 and has the lowest cost per test in the top group at $4.57. Artificial Analysis names it the highest-ranked open-weights model on its index (47). The weights are on Hugging Face under the "Kimi K3.1 Pro License": a 2.8T-parameter mixture-of-experts model with 104B active parameters and a 1M-token context. Moonshot's model card reports 65.7 on Terminal-Bench 4.0 and 75.5 on DeepSWE v1.1.

At that size it is a data-centre deployment, not something you run on a workstation. We couldn't confirm Moonshot's official per-token price from its own pricing page, so check it before budgeting.

## 6. Claude Sonnet 5.5 (Anthropic)

**Best for:** everyday coding in Claude-based tools at half Opus 5.5's token price.

Sonnet 5.5 scores 63.64% on Vals AI's Terminal-Bench 4.1, ahead of Claude Opus 5.5 (62.12%), at $2 / $10 per million tokens. Its weak point is time: Vals AI measured about 1 hour 22 minutes per test, the slowest of the top ten. Cost per test ($10.75) is also higher than its token price suggests, which usually means the model is using a lot of tokens per task.

## 7. Claude Opus 5.5 (Anthropic)

**Best for:** Anthropic's recommended default, especially inside Claude Code.

Anthropic's model overview says to "start with Claude Opus 5.5 for most workloads" and move to Fable 5.2 only when evals at higher effort fall short. OpenAI's own table has Opus 5.5 at 65.8% on Terminal-Bench 4.1, level with Fable 5.2, while Vals AI's independent run puts it at 62.12% and $13.48 per test. At $4 / $20 per million tokens with flat 1M-token pricing, it is a sensible middle option if you already use Claude tooling. Our [Claude Code December roundup](/blog/claude-code-december-2026-updates) covers recent changes to Anthropic's coding agent.

## 8. GPT-6.2 Sol (OpenAI)

**Best for:** budget coding agents and high-volume work.

GPT-6.2 Sol is the value pick of this list. It scores 58.08% on Terminal-Bench 4.1 at only $1.13 per test, roughly a fifth of Astra's cost. OpenAI prices it at $2 / $10 per million tokens with a 1.05M context and calls it "our go-to model for everyday work, from coding to powering agents at scale." For routine tickets, test writing and refactors, start here and escalate to Astra only for the tasks Sol fails.

## 9. DeepSeek V4.1 Flash 1214 (DeepSeek, open weights)

**Best for:** the lowest cost per task, and self-hosting under a permissive license.

DeepSeek's API now serves `deepseek-flash` with the V4.1-Flash-1214 update. Vals AI measured 44.95% on Terminal-Bench 4.1 at $0.68 per test, and Artificial Analysis lists it as the second-ranked open-weights model. DeepSeek's pricing page lists $0.30 per million input tokens (cache miss) and $1.20 per million output at peak, half that off-peak, with a 1M context. The V4.1 Flash weights on Hugging Face are under the MIT License. It is well behind the leaders, but cheap enough to use as a subagent that reads files and drafts small changes.

## 10. Grok 4.7 (SpaceXAI)

**Best for:** Grok Build (formerly Cursor) users who want a low token price.

Grok 4.7, released September 21, costs $2 / $6 per million tokens up to 200K prompt tokens and has a 500K context window. SpaceXAI reported 38.0% on Terminal-Bench 4.0 and 71.0% on DeepSWE v1.1. Independent results are weaker: Artificial Analysis scores it 35 on its Intelligence Index, and VentureBeat reported that it used about 81,000 output tokens per index task, which pushes up the real cost. It is not on the Vals AI Terminal-Bench 4.1 board. If you use it, it's probably because it's built into [Grok Build](/blog/cursor-is-now-grok-build).

## Also worth knowing

- **Meta Muse Ember 1.1** scored 44.95% on Vals AI's Terminal-Bench 4.1 at just $0.12 per test, making it a strong subagent model. See [our Muse Ember 1.1 article](/blog/meta-muse-ember-1-1).
- **MiniMax M4** also scored 44.95% on the same board, at $3.65 per test. Its weights are promised but not yet published. Details in [our MiniMax M4 article](/blog/minimax-m4).
- **Qwen4-35B-A3B** is a small Apache-2.0 model you can run on one GPU, but its model card lists only 21.2 on Terminal-Bench 4.1. See [our Qwen4 article](/blog/qwen4-35b-a3b-open-weights).

## What it means for developers

**Use a tiered setup, not one model.** The spread in cost per test is large: $0.68 for DeepSeek, $1.13 for GPT-6.2 Sol, $5.53 for GPT-6.3 Astra and $14.56 for Claude Fable 5.2. A common pattern is a cheap model for routine edits and subagent work, with a frontier model for planning and the tasks the cheap model fails.

**Look at cost per task, not price per token.** Fable 5.2 and Astra have identical token prices, yet Fable costs well over twice as much per test on Vals AI. Grok 4.7 has a low token price but uses many tokens. Your own evals should record cost per completed task.

**Harness matters as much as the model.** Google reports Gemini 4 Neon at 12.8% on SWE-sweep with the mini-SWE harness and 39.0% inside its own Antigravity tool. The same model can score very differently depending on the agent around it, so test models in the editor or agent you actually use.

**Keep agents on a short leash.** Stronger models take more actions without asking. Run them in sandboxes, use scoped credentials and keep secrets out of context. Our guide to [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai) is a good checklist, and [Claude Code in Veyra Studio](/blog/claude-code-in-veyra-studio) shows one way to use an agent from a lightweight editor.

## FAQ

### What is the best AI model for coding right now?

As of December 2026, GPT-6.3 Astra leads the independent Vals AI Terminal-Bench 4.1 leaderboard at 71.72%, and it costs less per test than Claude Fable 5.2. Fable 5.2 is still first on the Artificial Analysis Intelligence Index and leads Anthropic's own FrontierCode 2.0 results, so it remains a strong choice for the hardest reasoning tasks.

### Is Claude or GPT better for coding in December 2026?

On the independent Terminal-Bench 4.1 run, GPT-6.3 Astra scores higher (71.72% vs 66.16%) and costs less per test ($5.53 vs $14.56). Claude models have flat pricing across their 1M-token context and very cheap cache reads, which can matter for long sessions. Test both on your own repository before deciding.

### What is the best open-source AI model for coding?

Kimi K3.1 Pro is the strongest open-weights model on both the Vals AI Terminal-Bench 4.1 board (64.14%) and the Artificial Analysis index. For a cheaper and more permissively licensed option, DeepSeek V4.1 Flash scored 44.95% at $0.68 per test.

### What is the cheapest good AI model for coding?

GPT-6.2 Sol offers the best balance in this ranking, with 58.08% on Terminal-Bench 4.1 at $1.13 per test. If cost matters most, DeepSeek V4.1 Flash 1214 and Meta's Muse Ember 1.1 both scored 44.95% for under $1 per test.

## Sources

- [Terminal-Bench 4.1 leaderboard](https://www.vals.ai/benchmarks/terminal-bench-4-1) (Vals AI)
- [Terminal-Bench 4.1 hardens the verifiers behind the scores](https://snorkel.ai/resources/terminal-bench-4-1-hardens-the-verifiers-behind-the-scores/) (Snorkel AI)
- [LLM leaderboard](https://artificialanalysis.ai/leaderboards/models) (Artificial Analysis)
- [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) (OpenAI)
- [Models](https://developers.openai.com/api/docs/models) (OpenAI API docs)
- [Claude Fable 5.2 and Mythos 5.2](https://www.anthropic.com/claude-fable-and-mythos-5-2) (Anthropic)
- [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview) (Claude Platform docs)
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) (Claude Platform docs)
- [Introducing Gemini 4 Neon](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/) (Google)
- [Gemini 4 Carbon: our next frontier model](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-carbon/) (Google)
- [Gemini models](https://aistudio.google.com/docs/models) (Google AI Studio docs)
- [Gemini API pricing](https://aistudio.google.com/docs/pricing) (Google)
- [moonshotai/Kimi-K3.1-Pro model card](https://huggingface.co/moonshotai/Kimi-K3.1-Pro) (Moonshot AI, Hugging Face)
- [Models and pricing](https://api-docs.deepseek.com/quick_start/pricing) (DeepSeek API docs)
- [deepseek-ai/DeepSeek-V4.1-Flash model card](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash) (DeepSeek, Hugging Face)
- [Grok 4.7 pairs coding gains with the same affordable pricing](https://venturebeat.com/ai/grok-4-7-pairs-coding-gains-with-the-same-affordable-pricing-but-high-token-consumption-threatens-real-world-roi) (VentureBeat)
