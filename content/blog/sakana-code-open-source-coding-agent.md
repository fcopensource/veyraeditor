---
title: Sakana Code: an open-source coding agent in Rust, with Fugu Max v2
description: Sakana AI released Sakana Code, an Apache 2.0 coding agent with a Rust core and CLI, plus its Fugu Max v2 model at $1 / $4.50 per million tokens. What it is, the benchmark claims and the catches.
date: 2026-12-23
category: Tech News
keywords: Sakana Code, Sakana AI, Fugu Max v2, open source coding agent, Rust coding agent, Apache 2.0 AI agent, AI coding CLI, Sakana Code pricing, Claude Code alternative
---

**Sakana AI, the Tokyo-based research lab, has released Sakana Code: an open-source AI coding agent you run in your terminal.** It was announced on December 15, 2026, together with a new model, **Fugu Max v2**, which it uses by default.

## What is open, and what you pay for

There are two separate pieces:

- **The agent** (the program that reads your code, runs commands and edits files) is open source under the **Apache 2.0** license. Its core engine, `sakanacode-core`, and the `sakana` command-line tool are written in Rust and published on GitHub.
- **The model** (the AI doing the thinking) is Fugu Max v2, a paid API from Sakana.

The app and CLI are free, and you pay per use for the model:

| Fugu Max v2 | Price per 1M tokens |
|---|---|
| Input | $1.00 |
| Output | $4.50 |

That is cheap next to frontier models such as Claude Opus 5.6 ($4 / $20) or GPT-6.3 Astra ($8 / $40).

## The benchmark claims

Sakana reports a **75.4% average resolve rate across five coding benchmarks** at its highest effort setting, at about **$0.57 per task**.

These are Sakana's own numbers, measured in its own agent. Independent results aren't out yet. The cost per task is the more interesting figure: if it holds up, it's far below what frontier models cost on similar tests. Our guide on [cost per task vs price per token](/blog/ai-model-cost-per-task-explained) explains why that number matters.

## "Agent and model evolve together"

Sakana's pitch is that it trains the model and builds the agent side by side, so each is tuned for the other. That's the same idea behind Claude Code and Claude, or Codex and GPT: a model does best in the tool it was trained for.

## How to try it

Sakana publishes the code at `github.com/SakanaAI/SakanaCode`. Guides describe installing it with Rust's package manager:

```bash
cargo install sakanacode
```

Check the README for the current install steps first; the project is new and these may change. Reports say the CLI works on macOS and Linux, with Windows planned later.

## The catches

- **It's experimental.** The repository says so, with no promised support times or release schedule.
- **Third-party parts keep their own licenses.** Apache 2.0 covers Sakana's code, not everything bundled with it.
- **Your code goes to Sakana's API** when you use Fugu Max v2. Check the data policy before using it on private work.

## Who should look at it

Teams that want an **open, self-auditable coding agent** they can change, and anyone curious about a cheap model built for agent work. If you just want the strongest agent today, see our [best AI models for coding](/blog/best-ai-models-for-coding-december-2026) ranking.

## Sources

- [Sakana Code and Fugu Max v2: Closing the Loop for Evolving Agents](https://sakana.ai/sakana-code-release/) (Sakana AI)
- [Sakana AI Releases Open-Source Coding Agent and Fugu Max V2](https://www.unite.ai/sakana-ai-releases-open-source-coding-agent-and-fugu-max-v2/) (Unite.AI)
- [Sakana AI Opens Its Coding Agent and Ships Fugu Max v2](https://alphasignal.ai/news/sakana-ai-opens-its-coding-agent-and-ships-fugu-max-v2) (AlphaSignal)
