---
title: Devin is now on iPhone and iPad: run an AI coding agent from your phone
description: Cognition's Devin coding agent now has an iPhone and iPad app. Start coding sessions, answer its questions, review and merge pull requests by phone. Features, prices and the App Store markup.
date: 2026-12-23
category: Tech News
keywords: Devin iPhone app, Devin iPad, Cognition Devin, AI coding agent mobile, merge pull request from phone, Devin pricing, Devin Android, coding agent app, Devin Pro Max
---

**Cognition has released Devin, its AI coding agent, as an app for iPhone and iPad.** It launched on December 22, 2026, after a waitlisted beta that started in September. You can now start coding work, answer Devin's questions and merge its pull requests without opening a laptop.

## What you can do in the app

- **Start a session.** Describe a task, such as "add input validation to the signup form", and Devin starts working.
- **Get notified when Devin needs you.** Questions and decisions collect in a **Needs** section, with the related pull request attached.
- **Review and merge pull requests.** Read the changes and merge them from your phone.
- **Talk to it.** Live voice sessions let you explain a task out loud.

The work doesn't run on your phone. Devin runs on Cognition's cloud computers, so a session keeps going after you lock the screen. The phone is a remote control.

## Requirements and price

The app is free to download and needs **iOS 26 or iPadOS 26** or later.

| Plan | In the app | On Cognition's website |
|---|---|---|
| Pro | $25.99 / month | $20 / month |
| Max | $259.99 / month | $200 / month |

The in-app prices are about 30% higher, which reporters put down to App Store fees. If you already pay on the website, sign in with that account instead of subscribing again in the app.

## Android is coming

An Android version is in open testing on Google Play. Cognition says one of its own Devin bots built that app. That's a company claim no one outside has checked.

## Should you merge code from your phone?

It's convenient for small, well-tested changes: a typo fix, a dependency bump, a change your CI has fully checked. For anything bigger, a phone screen makes careful review hard. A few rules help:

1. **Keep branch protection on**, with tests required before merging.
2. **Only merge from your phone when CI is green**, and when the change is small enough to read in full.
3. **Leave anything touching security, payments or data migrations** for a proper screen.

## Context

Devin's desktop app is the former Windsurf editor, renamed **Devin Desktop** in June. This launch is part of a wider trend of agents that work in the cloud while you're away. Our post on [GitHub Copilot in the cloud](/blog/github-copilot-cloud-agent-december-2026-updates) covers a similar move from GitHub, and our [Grok Build vs Claude Code vs Codex vs Copilot](/blog/grok-build-vs-claude-code-vs-codex-vs-copilot) comparison covers the main options.

## Sources

- [Devin AI Launches on iPhone and iPad: What to Know](https://www.techrepublic.com/article/news-devin-ai-coding-app-iphone-ipad/) (TechRepublic)
- [Devin coding app on iPhone and iPad](https://www.digitaltrends.com/computing/devin-coding-app-is-now-on-your-iphone-and-ipad-letting-you-manage-ai-coding-projects-without-opening-your-laptop/) (Digital Trends)
- [Cognition Launches Devin AI Coding Agent On iPhone And iPad](https://dataconomy.com/2026/12/23/cognition-launches-devin-ai-coding-agent-on-iphone-and-ipad/) (Dataconomy)
- [Devin Desktop changelog](https://docs.devin.ai/desktop/changelog) (Cognition)
