---
title: Anthropic Releases Claude Opus 5.6 and Sonnet 5.6 for Coding and Visual Work
description: Anthropic's Claude Opus 5.6 and Sonnet 5.6 keep the previous API prices and add stronger vision, spatial reasoning and 3D model building.
date: 2026-12-22
category: Tech News
readingTime: 3
keywords: claude opus 5.6, claude sonnet 5.6, anthropic new models, claude api pricing, ai coding model, claude vision spatial reasoning, claude 3D builds
---

Anthropic released Claude Opus 5.6 and Claude Sonnet 5.6 on December 21, 2026. The company positions both models for coding, analysis and visual work. For developers, the notable points are that API prices match the previous generation and that Opus 5.6 is meant to be a clear upgrade for vision and spatial tasks.

## What changed

Anthropic's newsroom lists the launch as a December 21 announcement. It describes Opus 5.6 as adding depth to complex coding, knowledge work and interactive artifacts. Sonnet 5.6 is aimed at everyday reports, reviews and bug fixes, with higher output quality.

MacRumors reports that Anthropic calls Opus 5.6 a "substantial improvement" over Opus 5.5. The company says the model is more careful in its work, more capable overall, and better at tasks involving vision and spatial awareness. Anthropic's list of areas where Opus 5.6 is stronger includes:

- Coding and checking its own work
- Building simulations and visualizations
- Front-end web development
- Reading dense charts and documents
- Creating 3D models
- Creating images and video by writing software
- Computer use
- Biological research

For Sonnet 5.6, Anthropic claims "greatly improved intelligence" compared with Sonnet 5.5.

Anthropic is also adding a new artifact type called 3D Builds. You describe an object, Claude builds a 3D model, and you can refine it and export it. This matters if your team builds design tools, product visualisation or any workflow that moves from a text prompt to a visual asset.

## Availability and pricing

Both models are available now on all platforms. In the Claude apps, they are included in all paid plans, and Sonnet 5.6 becomes the default model for free users.

API pricing is the same as the predecessors:

- Claude Opus 5.6: $4 per million input tokens and $20 per million output tokens
- Claude Sonnet 5.6: $2 per million input tokens and $10 per million output tokens

At these rates, Sonnet 5.6 costs half as much per token as Opus 5.6 on both input and output.

Anthropic is also raising usage limits for the holiday period from December 21 to January 3. Eligible Pro, Max, Ultra, Team and seat-based Enterprise customers get up to 2x usage. Max and Ultra subscribers also receive extra guest passes.

## Safeguards you should plan for

Anthropic says both models have conservative safeguards against misuse in biology, cybersecurity and cryptography. Opus 5.6 also has safeguards against research into the pretraining of large language models. Some queries on these topics may be routed to older models.

According to MacRumors, the redirects can trigger on research in cryptography, number theory, algebraic geometry and combinatorics. Anthropic says it chose to start with strict, narrow safeguards and loosen them over time, and it acknowledges that some valid work may be affected.

## How to try it

In the Claude apps, pick the model from the model selector on your plan. For API use, confirm the exact model identifier in Anthropic's API documentation before you change a production configuration. I could not open the API reference for this article, so I have not listed identifiers here.

## What it means for developers

Most of the performance evidence right now comes from Anthropic. The pages I checked do not include independent benchmark results, so treat the capability claims as untested until you measure them on your own code.

The same per-token prices make an upgrade from Opus 5.5 easy to budget, but the cost of a task depends on how many tokens the model uses to finish it. Run a sample of your real workloads through both versions and compare total cost and success rate, not only the price list.

The price gap between the two models suggests a split. Use Sonnet 5.6 for high-volume work such as reviews, reports and routine fixes, and reserve Opus 5.6 for long, multi-step coding or visual tasks where the extra capability pays off. Build a router or a manual rule, and log which model handled each request so you can check the decision later.

Teams in security tooling, cryptography, number theory or ML research should test their prompts now. A redirect to an older model can change results without an obvious error, so add checks that flag when a response came from a different model than you requested.

Front-end and visualisation teams should try the 3D Builds artifact and the vision improvements with real screenshots, charts and design files. Those tests will show quickly whether the claimed gains apply to your domain.

## Sources

- [Newsroom](https://www.anthropic.com/news) (Anthropic)
- [Anthropic's New Claude Models Can Design 3D Objects](https://www.macrumors.com/2026/12/21/anthropic-claude-opus-5-6/) (MacRumors)
