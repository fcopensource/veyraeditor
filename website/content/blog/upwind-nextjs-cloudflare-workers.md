---
title: Upwind: run your Next.js app on Cloudflare Workers with no code changes
description: Upwind is a new open-source adapter that deploys a normal Next.js build to Cloudflare Workers or a plain Node.js server, using Next.js's official Adapter API. How it differs from OpenNext, setup and limits.
date: 2026-12-23
category: Tech News
keywords: Upwind Next.js, Next.js Cloudflare Workers, Next.js adapter API, OpenNext alternative, self-host Next.js, deploy Next.js Cloudflare, Next.js 16, vinext, Next.js without Vercel
---

**Upwind is a new open-source tool that runs an existing Next.js app on Cloudflare Workers, with no code changes.** It comes from a team called Arkor and launched on Product Hunt in mid-December 2026. The same build can also run on a plain Node.js server.

## The problem it solves

Next.js works best on Vercel, the company that makes it. Running it elsewhere, especially on edge platforms like Cloudflare Workers, has taken workarounds. Many teams want Cloudflare for its price and global network, without rewriting their app.

## How Upwind is different

There are now three main ways to put Next.js on Cloudflare:

| Tool | How it works |
|---|---|
| **vinext** | Re-creates the Next.js APIs on top of Vite |
| **OpenNext** | Adapts the "standalone" output of a Next.js build |
| **Upwind** | Uses Next.js's **official Adapter API** to read routes and prerendered pages straight from your normal `next build` |

The Adapter API became stable in Next.js 16.2. Because Upwind uses the official hook instead of reverse-engineering build output, it should break less when Next.js updates.

## One bundle, several hosts

Running a build writes a single deployment bundle in a `.arkor/` folder. That bundle runs on:

- **Cloudflare Workers**
- **A plain Node.js server**
- **Any host** that implements Upwind's published bundle format

Version 0.7.0 added native Node.js Functions support and targets Next.js 16.5.3.

## What you need

- **Next.js 16.2 or newer** (below 17)
- **Node.js 24.10 or newer**
- For Cloudflare: a **Workers Paid** plan, a workers.dev subdomain and a Cloudflare API token
- Matching versions of `upwind` and `@stayingupwind/adapter`

Follow the [official docs](https://stayingupwind.com/docs) for the install steps, since the project is moving fast.

## The limits

- **It's pre-1.0.** Expect changes.
- **SSR and Partial Prerendering on Workers are experimental.** Fully static pages are the safe part today.
- **Some features aren't supported**, including `experimental.optimizeCss` and `partialFallback`.

Test a staging deployment before moving production traffic.

## License

MIT or Apache 2.0, your choice.

## Who should try it

Teams already on Cloudflare who want to add a Next.js app, and anyone who wants a way out of being tied to one host. If you're on Next.js 16, also read our posts on [Next.js 16.5's Go route handlers](/blog/nextjs-16-5-go-route-handlers) and the [December Next.js security release](/blog/nextjs-december-2026-security-release).

## Sources

- [arkorlab/upwind](https://github.com/arkorlab/upwind) (GitHub)
- [Upwind v0.7.0 release notes](https://github.com/arkorlab/upwind/releases/tag/v0.7.0) (GitHub)
- [Upwind documentation](https://stayingupwind.com/docs) (Arkor)
- [Upwind: Open-source Next.js runtime for Cloudflare Workers](https://www.producthunt.com/products/upwind) (Product Hunt)
