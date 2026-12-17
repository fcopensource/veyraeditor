---
title: "GPT-6.3 Astra pricing explained: what real coding tasks cost and how to cut the bill"
description: GPT-6.3 Astra pricing in plain numbers, with the long-context rule, Batch, Fast mode, Codex plans and worked coding examples that show how to cut the bill.
date: 2026-12-18
category: Guides
readingTime: 8
keywords: GPT-6.3 Astra pricing, gpt-6.3-astra API cost, OpenAI API pricing 2026, GPT-6.3 Astra vs GPT-6.2 Sol, OpenAI long context pricing 272K, OpenAI Batch API discount, Codex credits GPT-6.3 Astra, reduce OpenAI API costs, prompt caching OpenAI
---

GPT-6.3 Astra pricing looks simple at first: $8 per million input tokens and $40 per million output tokens. In practice, the bill for a coding task depends just as much on the long-context rule, on caching and on which processing mode you pick. This guide sets out the prices from OpenAI's pricing and model pages, works through four example coding tasks with the arithmetic shown, and lists the changes that cut costs the most.

If you missed the launch, our news post on [GPT-6.3 Astra in ChatGPT, Codex and the API](/blog/openai-releases-gpt-6-3-astra-in-chatgpt-codex) covers what the model does and how to migrate.

## GPT-6.3 Astra pricing table

All prices are in US dollars per million tokens, from OpenAI's API pricing page and the `gpt-6.3-astra` model page.

| Rate | Up to 272K input tokens | Over 272K input tokens |
|---|---|---|
| Input | $8.00 | $16.00 |
| Cached input | $0.40 | $0.80 |
| Cache write, 30 minutes | $10.00 | $20.00 |
| Cache write, 12 hours | $20.00 | $40.00 |
| Output | $40.00 | $60.00 |

**The 272K rule.** OpenAI's pricing page says: "Above 272,000 input tokens, Long rates apply to all input and output tokens in that request." Cached input counts toward the threshold. So a request with 280,000 input tokens is not charged extra only on the last 8,000 tokens. The whole request, output included, moves to the higher column.

**Batch.** Batch costs half the Standard rate: $4 input, $0.20 cached input and $20 output for short requests. For long requests the Batch rates are $8 input, $0.40 cached input and $30 output.

**Fast mode.** Fast mode costs twice the Standard rate: $16 input, $0.80 cached input and $80 output for short requests. OpenAI renamed Priority processing to Fast mode on July 30, 2026. Ultrafast is not available for GPT-6.3 Astra.

**Discounted background windows.** For GPT-6.3 Astra, GPT-6.2 Astra, GPT-6.2 Sol, GPT-6.1 Terra and GPT-6 Luna, eligible background requests are 30% below Standard with a 2-hour completion window and 40% below Standard with an 8-hour window. The background guide says to set `background` to `true` and `background_options.completion_window` to `2h` or `8h`, with `service_tier` set to `default`. The feature is in public beta, and Standard requests can't reuse cache entries created by these discounted requests.

**Other surcharges.** Regional processing (data residency) and FedRAMP each add 10% for newer models. For GPT-6.3 Astra, OpenAI says the total premium is 10% when both apply.

**Limits.** The context window is 1,050,000 tokens, with up to 922,000 input tokens and 128,000 output tokens.

## ChatGPT and Codex plan access

If you use Astra through ChatGPT or Codex rather than the API, you pay a plan price instead of per-token rates.

- **Which plans.** OpenAI's announcement lists Plus, Pro, Business, Edu and Enterprise. The Codex pricing page says Free and Go get only GPT-6 Luna in the desktop app.
- **Plan prices.** Plus is $20 a month. Pro comes in $100, $200 and $500 monthly plans. Business is $20 per user per month billed annually for two or more users, or $25 billed monthly. Enterprise and Edu are priced through sales.
- **Usage.** OpenAI says Plus, Pro and Business users get three times the usage they had with GPT-6.2 Astra. The Codex pricing page estimates 18 to 150 local messages per 5-hour window on Plus and Standard Business for GPT-6.3 Astra, compared with 17 to 180 for GPT-6.2 Sol and 350 to 3,000 for GPT-6 Luna. Pro plans currently have no 5-hour limit. OpenAI stresses these are estimates, not fixed limits.
- **Credits.** When you run out of included usage, credits keep you working. The Codex rate card charges GPT-6.3 Astra 200 credits per million input tokens, 10 per million cached input tokens and 1,000 per million output tokens. GPT-6.2 Sol is 50, 2.5 and 250, and GPT-6 Luna is 2.5, 0.25 and 12.5. Fast mode typically costs twice the Standard credit rate.

Note that Astra costs four times as many credits as Sol for the same tokens, the same ratio as the API's dollar prices.

## Worked examples: what coding tasks cost

The token counts below are **example assumptions** chosen to be realistic for each task. Your own numbers will differ, so read the `usage` object on a few real requests before you budget. Each example uses Standard rates unless it says otherwise.

### Example 1: reviewing a pull request diff

Assume 30,000 input tokens (the diff, nearby files and instructions) and 4,000 output tokens.

- GPT-6.3 Astra: 30,000 × $8 / 1M = $0.24, plus 4,000 × $40 / 1M = $0.16. **Total: $0.40.**
- GPT-6.2 Sol: 30,000 × $2 / 1M = $0.06, plus 4,000 × $10 / 1M = $0.04. **Total: $0.10.**
- GPT-6 Luna: 30,000 × $0.10 / 1M = $0.003, plus 4,000 × $0.50 / 1M = $0.002. **Total: $0.005.**

At 1,000 reviews a month, that is $400 on Astra, $100 on Sol and $5 on Luna.

### Example 2: one question about a 500K-token repository

Assume 500,000 input tokens and 8,000 output tokens. This request is over 272K, so the long rates apply to all of it.

- **Standard:** 500,000 × $16 / 1M = $8.00, plus 8,000 × $60 / 1M = $0.48. **Total: $8.48.**
- **Batch:** 500,000 × $8 / 1M = $4.00, plus 8,000 × $30 / 1M = $0.24. **Total: $4.24.**
- **Trimmed to 250,000 tokens** (under the threshold): 250,000 × $8 / 1M = $2.00, plus 8,000 × $40 / 1M = $0.32. **Total: $2.32.**

Now assume you ask five questions about the same repository within 30 minutes. Without caching, that is 5 × $8.48 = $42.40. With caching, and assuming the first request's 500,000 tokens are billed as a 30-minute cache write at $20 per million in place of the $16 input rate:

- First question: 500,000 × $20 / 1M = $10.00, plus $0.48 output = $10.48.
- Each follow-up, assuming 2,000 new input tokens: 500,000 × $0.80 / 1M = $0.40, plus 2,000 × $16 / 1M = $0.032, plus $0.48 output = $0.912.
- Five questions: $10.48 + 4 × $0.912 = **$14.13**, about a third of the uncached cost.

### Example 3: an agent run in Codex or your own harness

Assume an agent loop of many short requests, each under 272K, that adds up to 2,000,000 input tokens (1,800,000 of them cache hits and 200,000 new) and 60,000 output tokens.

- **GPT-6.3 Astra:** 200,000 × $8 / 1M = $1.60, plus 1,800,000 × $0.40 / 1M = $0.72, plus 60,000 × $40 / 1M = $2.40. **Total: $4.72.** If the 200,000 new tokens are billed as 30-minute cache writes at $10 rather than $8, add $0.40.
- **Same run with no cache hits:** 2,000,000 × $8 / 1M = $16.00, plus $2.40 output. **Total: $18.40.**
- **Same run in Fast mode:** every rate doubles, so 2 × $4.72 = **$9.44.**
- **Same run on GPT-6.2 Sol:** 200,000 × $2 / 1M = $0.40, plus 1,800,000 × $0.10 / 1M = $0.18, plus 60,000 × $10 / 1M = $0.60. **Total: $1.18.**

In agent work, caching matters more than the headline input price. The cache hit rate is the number to watch.

### Example 4: a nightly batch of test generation

Assume 2,000 files, each with 6,000 input tokens and 2,000 output tokens. That is 12,000,000 input and 4,000,000 output tokens.

- **Standard:** 12M × $8 = $96, plus 4M × $40 = $160. **Total: $256.**
- **Batch:** half of that. **Total: $128.**
- **GPT-6.2 Sol on Batch:** 12M × $1 = $12, plus 4M × $5 = $20. **Total: $32.**

## How GPT-6.3 Astra compares with other models

Standard prices per million tokens, short context, from each vendor's pricing page:

| Model | Input | Cached input | Output | Long-context premium |
|---|---|---|---|---|
| GPT-6.3 Astra | $8.00 | $0.40 | $40.00 | Yes, over 272K |
| GPT-6.2 Sol | $2.00 | $0.10 | $10.00 | Yes, over 272K |
| GPT-6.1 Terra | $1.00 | $0.05 | $5.00 | Yes, over 272K |
| GPT-6 Luna | $0.10 | $0.01 | $0.50 | Yes, over 272K |
| Claude Fable 5.2 | $8.00 | $0.20 | $40.00 | No |
| Claude Opus 5.5 | $4.00 | $0.20 | $20.00 | No |
| Gemini 4 Carbon | $4.00 | $0.20 | $20.00 | None listed |

A few things stand out:

- **Within OpenAI's range,** GPT-6.2 Sol is a quarter of Astra's price on every line. OpenAI's own model guide recommends Sol for a balance of intelligence and cost and Luna for high-volume, cost-sensitive work, and it recommends Astra for complex reasoning and coding. GPT-6.2 Astra has the same prices as GPT-6.3 Astra, so staying on the older version saves nothing.
- **Against Claude Fable 5.2,** list prices for input and output match, but Anthropic charges cache hits at $0.20 and has no long-context premium. For Example 2, Fable 5.2 at list price would be 500,000 × $8 / 1M = $4.00 plus 8,000 × $40 / 1M = $0.32, or $4.32. Token counts differ between tokenizers, though, so the same repository will not be exactly 500,000 tokens on both. See our [Claude Fable 5.2 coverage](/blog/claude-november-2026-fable-5-2) for its other details.
- **Claude Opus 5.5 and Gemini 4 Carbon** both list at half of Astra's short-context price. Google notes that Gemini output prices include thinking tokens, and Gemini 4 cache writes start costing 1.25x the input rate on January 12, 2027 (our [Gemini API December roundup](/blog/gemini-api-december-2026-changes) has the details).

Price per token is not price per task. A model that needs fewer retries or shorter outputs can cost less per finished task even at a higher rate. OpenAI's launch table puts Astra's cost per task on Terminal-Bench 4.1 at $4.40 against $49.98 for Claude Fable 5.2, but those are OpenAI's numbers, so measure on your own work.

## Ways to cut your GPT-6.3 Astra bill

**Stay under 272K input tokens.** Crossing the line doubles input rates and raises output from $40 to $60 for the entire request. Send the files the task needs, not the whole repository. Summaries, symbol indexes and search tools usually beat a full dump.

**Keep prompts cache-friendly.** Put the stable parts (system prompt, tool definitions, project rules, large reference files) first and the changing parts last. Cached input is $0.40 against $8, a 95% saving. OpenAI says that since the GPT-6 Sol and Luna release, changing reasoning effort or turning tools on and off no longer breaks the cache, and you can set explicit breakpoints for where a cached prefix ends.

**Use Batch or background windows for anything that can wait.** Nightly test generation, bulk code review, documentation and evals rarely need an answer in seconds. Batch halves the price. The 8-hour background window takes 40% off Standard rates on eligible requests.

**Route by task.** Use Astra for hard migrations, long agent runs and bugs other models fail on. Send routine work, such as summarizing tool output, writing commit messages, classifying issues or reading files, to GPT-6.2 Sol or GPT-6 Luna. A planner and worker split, with a strong model planning and a cheap one doing the volume, is now a common agent design. Meta's [Muse Ember 1.1](/blog/meta-muse-ember-1-1) is priced for exactly that worker role.

**Lower reasoning effort where it doesn't help.** Effort accepts `low`, `medium`, `high`, `xhigh` and `max`. Easy requests at high effort spend more tokens for little gain. Test a lower setting on a sample of your real prompts.

**Avoid Fast mode by default.** It doubles every rate. Turn it on only for interactive sessions where waiting costs more than the tokens.

**Cap and watch output.** Output is five times the price of input. Ask for diffs instead of whole files, set sensible maximum output lengths, and log the `usage` field per task type so you can see where the money goes.

## FAQ

### How much does GPT-6.3 Astra cost per million tokens?

Standard API pricing is $8 per million input tokens, $0.40 per million cached input tokens and $40 per million output tokens. Cache writes cost $10 per million for 30-minute retention or $20 for 12 hours. Requests over 272,000 input tokens pay $16, $0.80 and $60 instead.

### Is GPT-6.3 Astra more expensive than GPT-6.2 Astra?

No. Per-token API prices are the same for both models, including the long-context, Batch and cache-write rates. OpenAI says Plus, Pro and Business users get three times the ChatGPT and Codex usage they had with GPT-6.2 Astra.

### What happens to pricing above 272K tokens?

The whole request moves to the higher rates, not just the tokens above the line. Cached input counts toward the 272,000-token threshold. Trimming context to stay under it often cuts a request's cost by more than half.

### Can I use GPT-6.3 Astra on a free ChatGPT plan?

No. OpenAI lists Plus, Pro, Business, Edu and Enterprise as the plans with GPT-6.3 Astra in ChatGPT and Codex. Free and Go users get GPT-6 Luna in the Codex desktop app.

### What is the cheapest way to run Astra on large jobs?

Use the Batch API, which halves every rate, and keep each request under 272K input tokens with a stable, cacheable prefix. If a job can wait a few hours but needs the Responses API, the 8-hour background window takes 40% off Standard rates on eligible requests.

## Sources

- [Pricing](https://developers.openai.com/api/docs/pricing) (OpenAI API docs)
- [GPT-6.3 Astra Model](https://developers.openai.com/api/docs/models/gpt-6.3-astra) (OpenAI API docs)
- [GPT-6.2 Sol Model](https://developers.openai.com/api/docs/models/gpt-6.2-sol) (OpenAI API docs)
- [GPT-6 Luna Model](https://developers.openai.com/api/docs/models/gpt-6-luna) (OpenAI API docs)
- [Models](https://developers.openai.com/api/docs/models) (OpenAI API docs)
- [Background mode](https://developers.openai.com/api/docs/guides/background) (OpenAI API docs)
- [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) (OpenAI)
- [Introducing GPT-6 Sol and Luna](https://openai.com/index/introducing-gpt-6-sol-and-luna) (OpenAI)
- [Codex Pricing](https://learn.chatgpt.com/docs/pricing) (OpenAI)
- [Codex rate card](https://help.openai.com/en/articles/20001106-codex-rate-card) (OpenAI Help Center)
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) (Claude Platform docs)
- [Gemini API pricing](https://aistudio.google.com/docs/pricing) (Google)
