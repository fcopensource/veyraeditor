---
title: AWS re:Invent 2026 for developers: new Amplify plans, Aurora branching and DuckDB in Athena
description: The re:Invent 2026 launches that change daily developer work: flat-rate Amplify, Aurora database branches, Athena on DuckDB and AWS Emulator.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: AWS re:Invent 2026, AWS Amplify pricing, Aurora PostgreSQL branching, Athena DuckDB, AWS Emulator, Amazon Bedrock Gateway, AWS Context, re:Invent 2026 developers
---

AWS published its re:Invent 2026 announcements from Las Vegas between November 30 and December 4, and as usual most of the attention went to AI agents. Several of the launches are useful to developers who never touch an agent, though: a rebuilt AWS Amplify with flat monthly pricing, writable branches of production Aurora databases, and Amazon Athena running on DuckDB. Here is what shipped, what is still in preview, and what each one costs.

## AWS Amplify gets flat-rate plans and spend caps

AWS announced the new Amplify on November 30. It bundles managed hosting with a backend in one AWS account, including a database and user sign-in. AWS says a single command takes code to a live app in under a minute, and it supports 18 frameworks, including Next.js, Nuxt and Astro.

The bigger change is billing. The [pricing page](https://aws.amazon.com/amplify/pricing/) lists three plans:

- **Basic**, $0 a month: up to 25 apps and 2 backends, 5 vCPU-hours of hosting compute, 100 GB of data transfer. It never bills. When an allowance runs out, that resource pauses until the next cycle.
- **Pro**, $20 a month: up to 50 apps, 10 backends, 100 vCPU-hours and 1 TB of transfer.
- **Pro Plus**, $45 a month: up to 100 apps, 20 backends, 150 vCPU-hours and 50 TB of transfer.

Overages are off by default. If you turn them on, extra compute and database storage are billed at listed rates (for example $0.12 per active vCPU-hour), and you can set a spending cap that pauses usage when reached. Data transfer and requests are never billed. AWS says spikes up to three times your allowance are covered for up to three billing cycles, after which delivery may slow but the bill stays the same. Alerts fire at 50%, 80% and 100% of each allowance.

The plan covers Amplify only: S3, Bedrock and other services you call still bill at their own rates.

## Aurora PostgreSQL branches for every pull request

Database branching for Amazon Aurora PostgreSQL entered preview on December 2. A branch is an isolated, writable copy of a production database that runs on its own serverless compute, scales to zero and uses copy-on-write storage, so testing on it does not touch production data.

Branches inherit the parent cluster's encryption, IAM controls, database users and roles, and dynamic data masking policies. Aurora deletes a branch when its time-to-live expires. AWS says there is no extra charge for branching; you pay Aurora serverless rates for the compute a branch uses and the data changed in it.

The preview requires Aurora PostgreSQL 17 or later and runs only in US East (Ohio), Europe (Frankfurt) and Asia Pacific (Mumbai). You can manage branches from the console, the AWS CLI, the SDKs and the AWS MCP Server. Teams that have been using Neon or a shared staging database for per-PR environments now have a native option, at least in those three regions.

## Athena now runs on DuckDB

Amazon Athena is now powered by DuckDB, in preview. AWS says a query written for DuckDB runs the same way in Athena, and claims up to 2x faster performance than Athena engine version 3 and up to 50% lower cost on queries of 100 GB or more. A plugin called DuckDB Scales, also in preview, spreads a single large query across multiple servers. AWS plans to open source it when Athena on DuckDB reaches general availability in 2027.

DuckDB is also coming to Amazon EMR and will be built into Amazon Redshift. The DuckDB team, DuckLabs, is now part of AWS and keeps leading DuckDB as an open source project. If you already prototype analytics locally in DuckDB, the promise is that the same SQL runs against S3 without rewriting it.

## AWS Emulator runs AWS APIs on your laptop

Announced just before the conference, on November 11, AWS Emulator runs AWS APIs locally or in CI with no AWS account. Your existing SDK and CLI calls go to the emulator, which uses its own credentials. AWS says supported operations return the same results and errors as AWS; unsupported ones return `501 Not Implemented`. State lives in memory, and each instance gets its own port, keys and state, so parallel test jobs don't collide.

There is no service fee, and the source is published on GitHub under CC0 1.0. Fidelity varies by service, and AWS publishes a [fidelity report](https://docs.aws.amazon.com/emulator/latest/userguide/fidelity.html). Check it for the services you depend on before you replace LocalStack or your own mocks.

## The agent-related launches

A few other launches matter mostly if you build on Bedrock:

- **Amazon Bedrock Gateway and smart routing** (gated preview) let admins set daily, weekly or monthly dollar limits per user or application, restrict which models each group can use, and log every request with caller, model and cost to S3. AWS says early results from smart routing show quality comparable to always using the top model in a family at 40 to 50% lower inference cost.
- **AWS Context** is generally available in three regions. It builds a shared map of business terms and data sources that agents query over MCP, at no additional charge for eligible AWS data services.

## What it means for developers

The common thread is cheaper, safer places to try things. Aurora branches, AWS Emulator and Amplify's capped plans all reduce the cost of a mistake: you test schema changes against real data without touching production, run integration tests without an account, and host a side project without an open-ended bill.
The caveats are the usual ones for re:Invent. Branching, Athena on DuckDB and Bedrock Gateway are previews with limited regions and no GA dates, and the Emulator's fidelity is uneven. Amplify's new pricing is the piece you can act on today. If you run small apps on Amplify Hosting or similar platforms, compare the Pro plan's allowances with your last few invoices. If you plan to try Aurora branching, check that your cluster is on PostgreSQL 17 or later and in one of the preview regions. And if an agent will be creating branches or calling AWS for you, give it scoped credentials and keep long-lived keys out of its context. [This guide](/blog/keeping-secrets-out-of-ai) covers the basics.

## Sources

- [AWS re:Invent 2026: AI innovations, AWS news and launches](https://www.aboutamazon.com/news/aws/aws-re-invent-2026-ai-news-updates) (About Amazon)
- [What is AWS Amplify](https://www.aboutamazon.com/news/aws/what-is-aws-amplify) (About Amazon)
- [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/) (AWS)
- [Database branching for Amazon Aurora PostgreSQL (Preview)](https://aws.amazon.com/about-aws/whats-new/2026/12/aurora-postgresql-branching-preview/) (AWS What's New)
- [Amazon Athena powered by DuckDB](https://www.aboutamazon.com/news/aws/amazon-athena-duckdb-faster-analytics-queries) (About Amazon)
- [AWS Emulator now available](https://aws.amazon.com/about-aws/whats-new/2026/11/aws-emulator-now-available/) (AWS What's New)
- [Amazon Bedrock Gateway and smart routing (gated preview)](https://aws.amazon.com/about-aws/whats-new/2026/12/amazon-bedrock-gateway-smart-routing-gated-preview/) (AWS What's New)
- [AWS Context is now generally available](https://aws.amazon.com/about-aws/whats-new/2026/12/aws-context-is-now-generally-available/) (AWS What's New)
