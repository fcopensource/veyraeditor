---
title: Latest Claude models compared: which one should you use?
description: The latest Claude models are Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5. Compare prices, plans and benchmark scores, and see which one fits your work.
date: 2026-12-19
category: Guides
keywords: latest Claude model, Claude models compared, which Claude model to use, Claude Opus 5.5 vs Sonnet 5.5, Claude Haiku 5.5, Claude Fable 5.2, Claude API pricing, Claude free plan models, newest Claude model December 2026
image: /blog/covers/latest-claude-models-compared.jpg
imageAlt: Four glossy speech bubbles in a row, growing from small and cream to large and deep red, standing for the four Claude model sizes
---

**The latest Claude models are Claude Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5.** Start with Opus 5.5 for most work. Choose Sonnet 5.5 for everyday tasks at half the token price, Haiku 5.5 for fast, high-volume jobs, and Fable 5.2 for the hardest problems. On Claude's free plan, you get Sonnet and Haiku.

That is the short answer, and it matches Anthropic's own advice. The rest of this guide shows the prices, what each plan includes, how the models score, and how to pick one without overpaying. We checked every price and specification against Anthropic's pages on December 19, 2026.

## The latest Claude models at a glance

| | Haiku 5.5 | Sonnet 5.5 | Opus 5.5 | Fable 5.2 |
|---|---|---|---|---|
| Best for | Fast, repetitive, high-volume tasks | Well-scoped everyday work | Complex coding and knowledge work | The hardest, longest projects |
| Released | October 7, 2026 | September 28, 2026 | September 22, 2026 | November 9, 2026 |
| Speed | Fastest | Fast | Moderate | Moderate |
| Input price per 1M tokens | $0.10* | $2 | $4 | $8 |
| Output price per 1M tokens | $0.50* | $10 | $20 | $40 |
| Context window | 1M tokens | 1M tokens | 1M tokens | 1M tokens |
| Maximum output | 128K tokens | 128K tokens | 128K tokens | 128K tokens |
| Knowledge cutoff | June 2026 | June 2026 | June 2026 | June 2026 |
| On the free plan | Yes | Yes | No | No |

*Haiku 5.5 costs $0.50 input and $2.50 output when a prompt is over 100,000 tokens.

A token is a piece of a word. Anthropic says 1M tokens is roughly 555,000 words on the current models, so all four can read several long books in one request. All four also accept images as well as text.

The newest of the four is Fable 5.2. The version numbers don't line up because each size is updated on its own schedule.

## Which Claude model should you use?

Match the model to the job:

| Your task | Start with | Why |
|---|---|---|
| Not sure yet | Opus 5.5 | Anthropic's recommended starting point for most work |
| Chat, writing, summaries, slides | Sonnet 5.5 | Quick, and included in the free plan |
| Fixing a bug or building a small feature | Sonnet 5.5 | Strong on clear, limited coding tasks |
| Large refactor or a codebase migration | Opus 5.5 | Better judgment over long, messy work |
| Sorting tickets, extracting data, routing | Haiku 5.5 | Lowest price and fastest replies |
| Deep research or an agent that runs for hours | Opus 5.5, then Fable 5.2 | Move up only if Opus falls short |

A useful rule: the less clearly you can describe the task, the bigger the model you need. If you can write the instructions as a checklist, a smaller model will often do.

### Claude Opus 5.5: the default choice

Opus 5.5 is built for long coding sessions and knowledge work. Anthropic prices it 20% below Opus 5 per token, and says typical workloads cost about 40% less because it also uses fewer tokens per task.

**Choose it when** the work is open-ended, touches many files, or would be expensive to get wrong.

### Claude Sonnet 5.5: the value pick

Sonnet 5.5 costs half as much per token as Opus 5.5 and responds faster. Anthropic describes it as strongest at "well-scoped everyday tasks, fixing bugs, and creating polished documents, slides, and spreadsheets."

**Choose it when** you know what you want and can say so clearly.

### Claude Haiku 5.5: the cheap, fast one

Haiku 5.5 is priced 90% below Haiku 4.5 for prompts up to 100,000 tokens. Anthropic suggests it for summaries, classification, database queries and live customer support, and as a helper that a bigger model hands small jobs to. It also says Sonnet and Opus remain better for complex agentic coding.

**Choose it when** you run the same simple task thousands of times, or when a fast reply matters most.

### Claude Fable 5.2: the most capable

Fable 5.2 is Anthropic's most capable model open to all customers. It costs twice as much per token as Opus 5.5. Anthropic's advice is to move up to it only when Opus 5.5 at higher effort still isn't good enough.

**Choose it when** you have tried Opus 5.5 on a real task and can see where it fails. Developers should read about the [breaking changes in Fable 5.2](/blog/claude-november-2026-fable-5-2) before switching.

### What about Claude Mythos 5.2?

Mythos 5.2 is the same underlying model as Fable 5.2, at the same price, but only verified organizations can use it, for example for approved cybersecurity or life sciences work. Most people can ignore it.

## Claude Opus 5.5 vs Sonnet 5.5

This is the choice most people face, and it's closer than the prices suggest. These scores come from Anthropic's launch posts. Higher is better.

| Test | Haiku 5.5 | Sonnet 5.5 | Opus 5.5 | Fable 5.2 |
|---|---|---|---|---|
| Humanity's Last Exam, with tools (expert knowledge) | 57.4% | 64.5% | 67.7% | 74.2% |
| Chartography, no tools (reading charts) | 46.4% | 61.6% | 64.4% | 73.4% |
| GDPval-AA v2.1 (office work, Elo score) | 1620 | 1844 | 1846 | not listed |
| Terminal-Bench 4.0 (agentic coding) | 39.2% | 70.6% | 66.4% | not listed |

Two things stand out. On office work, Sonnet and Opus are almost level. On Terminal-Bench 4.0, Sonnet actually scores higher.

So why pay for Opus? Anthropic says that in its own testing, and that of outside testers, Opus 5.5 "remains clearly stronger at complex, open-ended work requiring sustained judgment," which benchmarks don't fully capture.

These are the vendor's own numbers, mostly at the highest effort settings, so treat them as a guide. In the independent Vals AI run of the newer Terminal-Bench 4.1, as of December 14, Fable 5.2 scored 66.16%, Sonnet 5.5 63.64% and Opus 5.5 62.12%. To see them against GPT, Gemini and open models, read our [ranking of the best AI models for coding](/blog/best-ai-models-for-coding-december-2026).

## Which Claude models are free?

Claude's free plan includes Sonnet and Haiku, with limited usage. You need a paid plan for Opus, and Fable has extra rules.

| Plan | Price | Haiku and Sonnet | Opus | Fable |
|---|---|---|---|---|
| Free | $0 | Yes | No | No |
| Pro | $20 a month, or $17 a month billed yearly | Yes | Yes | Paid separately with usage credits |
| Max | $100 a month | Yes | Yes | Up to half of your weekly limit |
| Ultra | $200 a month | Yes | Yes | Up to half of your weekly limit |
| Team | From $20 a seat a month, billed yearly | Yes | Yes | Premium seats, up to half of the weekly limit |

Enterprise plans include all four, with usage billed at API rates. If you mainly chat, write and summarize, try the free plan first. Pro makes sense when you need Opus or keep reaching the limits.

## What the Claude API really costs

Prices per million tokens are hard to picture, so here are two worked examples using the list prices.

**A support bot** that answers 10,000 questions, each with 2,000 tokens in and 400 tokens out:

| Model | Cost |
|---|---|
| Haiku 5.5 | $4 |
| Sonnet 5.5 | $80 |
| Opus 5.5 | $160 |
| Fable 5.2 | $320 |

**A long coding session** with 3 million tokens read from cache, 200,000 written to the five-minute cache and 40,000 tokens of output:

| Model | Cost |
|---|---|
| Sonnet 5.5 | $1.20 |
| Opus 5.5 | $2.40 |
| Fable 5.2 | $4.20 |

The gap shrinks in the second example because Opus 5.5 and Fable 5.2 both charge $0.20 per million tokens for cache reads. These examples assume every model uses the same number of tokens. In practice they don't, so measure the cost per finished task on your own work.

### Four ways to pay less

1. **Turn on prompt caching.** Cached input costs between 2.5% and 10% of the normal input price, depending on the model.
2. **Use the Batch API** when you can wait for the answer. It halves input and output prices.
3. **Keep Haiku prompts under 100,000 tokens.** Above that, the whole request costs five times as much.
4. **Lower the effort before you change model.** More on that next.

## Set the effort level before you switch models

Effort controls how long Claude thinks and how much it checks its work. The levels are low, medium, high, xhigh and max. Higher effort can give better answers, but it takes longer and uses more tokens.

Anthropic's documentation says that tuning effort "often works better than switching models." So if an answer is weak, raise the effort once before moving to a bigger model. If replies are slow or you keep hitting your limit, lower it.

On the API, the default is medium for Opus 5.5 and Haiku 5.5, and high for Sonnet 5.5 and Fable 5.2. In the Claude apps and Claude Code, Sonnet 5.5 and Fable 5.2 default to medium instead. The same model can therefore behave differently in the two places.

## How to use the latest Claude models

**In the Claude app:** open a chat and choose a model from the model menu. At work, your admin may limit what appears there.

**In Claude Code:** type `/model` to switch. You can also run Claude Code [inside Veyra Studio](/blog/claude-code-in-veyra-studio), in a panel beside your code.

**On the API:** use these exact model IDs, with no date at the end.

| Model | API model ID |
|---|---|
| Fable 5.2 | `claude-fable-5-2` |
| Opus 5.5 | `claude-opus-5-5` |
| Sonnet 5.5 | `claude-sonnet-5-5` |
| Haiku 5.5 | `claude-haiku-5-5` |

A minimal Python request looks like this:

```python
import anthropic

client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    output_config={"effort": "medium"},
    messages=[{"role": "user", "content": "Explain this error: ..."}],
)

for block in response.content:
    if block.type == "text":
        print(block.text)
```

The models are also offered through Amazon Bedrock, Google Cloud and Microsoft Foundry. Never paste an API key into your code or a chat. Our guide to [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai) shows safer ways to store it.

## Moving from an older Claude model

Check these dates if your app still names an older model:

- **Sonnet 4.5** was retired on the Claude API on November 30, 2026. Requests to it now fail. Anthropic recommends Sonnet 5.5.
- **Opus 4.5** is scheduled for retirement on January 22, 2027. Anthropic recommends Opus 5.5.

Changing the model ID may not be enough. On all four current models, the old `budget_tokens` thinking setting returns an error. Text also counts as about 30% more tokens than on Sonnet 4.6, Haiku 4.5 and earlier models, so update your cost estimates and length limits. Follow Anthropic's migration guide for your model and test before you switch.

## A 15-minute test to find your model

Benchmarks can't tell you how a model handles your work. This can:

1. Pick five real tasks you finished recently, so you know what a good answer looks like.
2. Run them on Sonnet 5.5 at medium effort.
3. Run any that failed on Opus 5.5.
4. If the simple ones all passed, try those on Haiku 5.5.
5. Keep the cheapest model that passes. Test Fable 5.2 only on tasks Opus failed.

Many people end up using two: a smaller model for routine work and a bigger one for the hard parts.

## Frequently asked questions

### What is the latest Claude model?

Claude Fable 5.2, released on November 9, 2026, is the newest one open to everyone. The latest versions of the other sizes are Opus 5.5, Sonnet 5.5 and Haiku 5.5.

### Which Claude model is best for coding?

Start with Opus 5.5 for large or unclear coding work, and Sonnet 5.5 for bug fixes and small features. Use Fable 5.2 for very long or unusually hard projects where Opus falls short.

### Is Claude Opus better than Sonnet?

For complex, open-ended work, yes, according to Anthropic. For clear everyday tasks the two score very close together, and Sonnet 5.5 costs half as much per token.

### What is the cheapest Claude model?

Haiku 5.5, from $0.10 per million input tokens and $0.50 per million output tokens on the API. In the Claude app, both Haiku and Sonnet are free to use within the plan's limits.

### Is there a Claude 6?

Anthropic's list of models shows no Claude 6 as of December 19, 2026. The current generation is Claude 5.

## The bottom line

Use Opus 5.5 if you want one model for serious work. Use Sonnet 5.5 if you want the best value, or you're on the free plan. Give Haiku 5.5 the repetitive jobs, and save Fable 5.2 for problems the others can't finish.

Want to try them on real code? [Download Veyra Studio](/download) and open Claude Code beside your project. If you're still choosing between assistants, compare the [best AI chatbots](/blog/best-ai-chatbots-december-2026).

## Sources

- [Models overview](https://platform.claude.com/docs/en/models/overview) (Claude Platform docs)
- [Choosing the right model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) (Claude Platform docs)
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) (Claude Platform docs)
- [Model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations) (Claude Platform docs)
- [Plans and pricing](https://claude.com/pricing) (Claude)
- [Choosing a Claude model for work](https://academy.claude.com/tutorials/choosing-a-claude-model-for-work) (Claude Academy)
- [Introducing Claude Fable 5.2 and Claude Mythos 5.2](https://www.anthropic.com/claude-fable-and-mythos-5-2) (Anthropic)
- [Introducing Claude Opus 5.5](https://www.anthropic.com/claude-opus-5-5) (Anthropic)
- [Introducing Claude Sonnet 5.5](https://www.anthropic.com/claude-sonnet-5-5) (Anthropic)
- [Introducing Claude Haiku 5.5](https://www.anthropic.com/claude-haiku-5-5) (Anthropic)
