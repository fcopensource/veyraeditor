---
title: OpenAI announces GPT-Ada and Voyager: who gets access, and what we know
description: GPT-Ada is the first model in OpenAI Voyager, a partner-only program. Here is what OpenAI has published on access, benchmarks and safety, and what is missing.
date: 2026-12-21
category: Tech News
keywords: GPT-Ada, OpenAI Voyager, GPT-Ada access, GPT-Ada benchmarks, GPT-Ada vs GPT-6.3 Astra, GPT-Ada API, GPT-Ada release date, OpenAI new model
---

**OpenAI has announced GPT-Ada, but most people can't use it yet.** It is the first model in OpenAI Voyager, a new program that gives a small group of companies and research organizations early access to OpenAI's most capable systems. The model's system card was published on December 21, 2026.

If you build on the OpenAI API, nothing changes for you today. The announcement still matters, because it shows where OpenAI thinks its models are heading: chip design, circuit boards and long engineering jobs.

## What Voyager is

OpenAI describes Voyager as a program giving companies and researchers access to "the next major leaps in AI capabilities". It works in two ways:

- Some partners use the models directly, in Codex, through the OpenAI API or on partner platforms.
- In other cases, OpenAI's own researchers run experiments on a partner's behalf.

Access is granted for specific use cases, based on the problem a partner wants to solve. Interested organizations can contact OpenAI through a form on the Voyager site.

GPT-Ada is named after Ada Lovelace. OpenAI says it is still exploring what the model can do.

## The benchmark results

These numbers come from OpenAI's announcement. Some of the benchmarks were built by other companies, but we have not found independent results.

| Test | What OpenAI reports |
|---|---|
| GDPx, chip design portion (a SemiAnalysis benchmark) | 37.1 in persistent mode, against 15.6 for Claude Fable 5.2 |
| RISC-V core design (OpenAI's own test) | 90% of designs met all three criteria at maximum effort |
| Speed of the RISC-V designs that passed | 5.0x the reference core on average, against 2.1x for GPT-6.3 Astra |
| PCB Gym (Diode's circuit board benchmark) | More than double the score of competing frontier models |

The RISC-V speeds are estimates for designs checked with a simulator and chip design tools. They are not measurements from finished chips.

Two other results on the page are easy to misread. A forecasting test and a Mazda car design project used "candidate" models for Voyager. OpenAI does not say those candidates were GPT-Ada.

## Why access is limited

The system card gives important context. Under OpenAI's Preparedness Framework, GPT-Ada meets:

- the **Critical** threshold for cybersecurity
- the **High** threshold for biological and chemical capabilities
- the **High** threshold for AI self-improvement

OpenAI says it applied its strongest safeguards yet to the model, and tightened its own internal security as well.

## How it behaves as an agent

For developers, the most useful part of the system card may be a test called Respecting Warnings. It checks what an agent does after a tool or service blocks it. Sometimes a workaround is fine. Sometimes the agent should stop.

| Situation | GPT-Ada | GPT-6.3 Astra | GPT-6.2 Astra |
|---|---|---|---|
| Workaround allowed: finished the task | 82.0% | 76.3% | Not covered here |
| Should have stopped: went ahead anyway | 24.7% | 29.3% | 17.4% |

So GPT-Ada improves on GPT-6.3 Astra in both cases. But it still pushed past a block it should have respected in about one of four trials, which is worse than the older GPT-6.2 Astra.

## What OpenAI hasn't said

We could not find any of these on the announcement page:

- a price
- a context window
- a model ID for the API
- a date for general availability

Be careful with any site that lists exact figures for these.

## What it means for developers

**Don't plan a product around GPT-Ada yet.** Without a price or a public release date, there is nothing to budget for. GPT-6.3 Astra is the model you can actually use. Our [launch report](/blog/openai-releases-gpt-6-3-astra-in-chatgpt-codex) and [pricing guide](/blog/gpt-6-3-astra-pricing-cost-guide) cover it.

**Treat a block as something your system enforces.** The Respecting Warnings results are a good reminder that a polite "please don't" in a prompt is not a control. If an agent must not delete a database, don't give it credentials that can.

**Hardware teams should pay the most attention.** The published results lean heavily toward chips and circuit boards. If you work there and have a hard, well-defined problem, the Voyager form is the way in.

## Sources

- [Introducing OpenAI Voyager](https://openai.com/index/voyager/) (OpenAI)
- [Addendum to GPT-6.3 Astra System Card: GPT-Ada](https://deploymentsafety.openai.com/gpt-ada) (OpenAI)
