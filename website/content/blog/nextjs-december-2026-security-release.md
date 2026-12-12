---
title: Next.js December security release on December 15: eight high-severity fixes, patches on 16.5.x
description: Next.js will patch eight high, one medium and one low severity vulnerabilities on December 15, on the 16.5.x line. How to get ready before then.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Next.js security release December 2026, Next.js December 15 patch, Next.js 16.5 security, Next.js vulnerability, upgrade Next.js 16.5, Next.js 15 end of support, Next.js LTS, Next.js self-hosted security
---

Next.js has scheduled a security release for Tuesday, December 15, 2026. The advance notice lists eight high, one medium and one low severity vulnerability in Next.js, plus one medium severity issue in Vercel's Next.js integration. The patches will land on the 16.5.x line, which shipped only on December 2. If your app is still on 16.4, the upgrade work starts now, not on Tuesday.

## What has been announced

The Next.js team posted the advance notice on December 1. It gives the counts and severities but no details. The team says it will publish the full advisories with the release, including impact, affected versions and upgrade instructions, and it recommends upgrading once patched versions are out.

The important detail is the version line. Next.js 16.5.0 was released on December 2, and the security patch will ship as a 16.5.x release. Because many teams need time to test a minor upgrade, the team gave two weeks of notice instead of the usual one.

The notice does not mention Next.js 15. Under the official support policy, 15.x is in Maintenance LTS and still gets security releases through January 31, 2027, after an extension from its original end date of October 21, 2026. Recent releases have shipped a 15.5 patch alongside the 16.x one (November's was 16.4.5 and 15.5.29). Whether December follows the same pattern will only be clear when the advisories are published.

## Why this is a pattern, not a one-off

Since July, Next.js has followed a scheduled security release program: roughly once a month, the team posts advance notice with a date and the highest severity, then ships patches and advisories together. The team explained the change by pointing to fast-rising vulnerability research across the industry, driven by LLM-assisted discovery. It also runs the same class of tooling against Next.js itself.

The November 3 release gives a sense of what these batches contain. It fixed seven issues. Several involved Cache Components and `use cache`, where cached content could be served across tenants or users under specific conditions. Others covered cookie values exposed through an internal header in Edge routes, an SVG filter bypass in image optimization, and response mix-ups behind certain HTTP/1.1 reverse proxies in self-hosted apps. Two of the issues only affected self-hosted deployments. That is worth remembering: hosting platforms can deploy firewall rules ahead of a patch, but a self-hosted server only gets the fix when you upgrade.

## How to prepare before December 15

**Move to 16.5 now.** Upgrading from 16.4 to 16.5 is a minor version change, but the release includes real changes in build behavior. Turbopack's disk cache garbage collector is now on by default, and functions using `'use cache: remote'` can now reuse cache entries across deployments. Test the minor upgrade this week so that Tuesday's step is a patch bump:

```bash
npm install next@latest
```

Run your build and test suite, check a preview deployment, and pay particular attention to anything that depends on caching.

**Find every deployed Next.js app.** Marketing sites, internal dashboards and old prototypes are often pinned to an older version and forgotten. List them with their `next` version and hosting type.

**Plan for Next.js 15 separately.** If you can't move to 16 yet, watch the December 15 post to see whether a 15.5 patch is included, and put the January 31, 2027 end of security releases for 15.x on your calendar.

**Self-hosted apps go first.** Apps behind your own reverse proxy don't benefit from platform-level mitigations. Schedule their deploy for the day of the release.

**Consider an automated upgrade path.** Next.js 16.5 adds `next upgrade --ci`, which sets up a GitHub Actions workflow that checks daily for new releases and can be limited to security advisories only. A coding agent applies the upgrade and opens a pull request for review. It needs an API key for the agent stored as a repository secret, so weigh that against how often you would otherwise patch by hand.

## A related 16.5 security feature

For everything else in this release, including Go Route Handlers and faster Turbopack builds, see [what is new in Next.js 16.5](/blog/nextjs-16-5-go-route-handlers).

16.5 also adds an experimental safe mode for image optimization, enabled with `experimental.imgOptSafeMode`. It processes untrusted images with memory-safe decoders, process isolation and Linux seccomp sandboxing. The team notes the option may be ignored in production on platforms with their own image optimization service, such as Vercel, which already apply similar protections. For self-hosted apps that optimize user-supplied images, it is worth testing in staging.

## What it means for developers

Next.js now has a predictable patch rhythm, and it is fairly frequent. Monthly security releases with high-severity fixes mean that a Next.js app can't be deployed and then left alone for half a year anymore. Treat framework upgrades like dependency updates: small and often, with a test suite you trust.

The timing of this release also shows a catch in the program. When a security patch ships only on the newest minor line, teams that lag one minor behind have to absorb a feature upgrade and a security upgrade in the same week. Staying on the latest minor, or at least testing it within a few days of release, removes that pressure.

Finally, Next.js 15 users have about seven weeks of security coverage left. After January 31, 2027, a high-severity bug in 15.x will have no official fix. If you have a 15.x app that nobody wants to touch, now is the time to plan the move to 16.

## Sources

- [Upcoming Next.js December Security Release](https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026) (Next.js Blog)
- [Next.js 16.5](https://nextjs.org/blog/next-16-5) (Next.js Blog)
- [November 2026 Security Release](https://nextjs.org/blog/november-2026-security-release) (Next.js Blog)
- [Next.js Security Release and Our Next Patch Release](https://nextjs.org/blog/next-security-release-program) (Next.js Blog)
- [Next.js Support Policy](https://nextjs.org/support-policy) (Next.js)
