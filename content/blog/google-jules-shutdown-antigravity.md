---
title: Google Jules shuts down on December 31: how to export your data and move to Antigravity
description: Google's Jules coding agent closes on December 31, 2026, and nothing moves to Antigravity automatically. What to export, the plaintext secrets warning and your options.
date: 2026-12-23
category: Tech News
keywords: Google Jules shutdown, Jules wind down, Jules export, Google Antigravity, Jules alternative, Jules Tools CLI, Gemini coding agent, migrate from Jules, AI coding agent shutdown
---

**Google is shutting down Jules, its AI coding agent, on December 31, 2026.** Google is folding its coding work into **Antigravity**, its newer agent platform and editor. Nothing moves across automatically, so if you use Jules you have about a week to export your data.

## The timeline

- **October 29, 2026:** Google announces the "Jules Turndown" in the Jules changelog, as part of its work to "unify our agentic coding efforts".
- **November 11, 2026:** Jules becomes read-only. You can't start new tasks.
- **December 31, 2026:** Jules closes.

## Your code is safe

Jules worked on your GitHub repositories. Your **code, branches and pull requests stay in GitHub**. Only the data Jules kept itself disappears.

## What to export

Google's migration guide lists what the export saves to a local folder:

- Settings
- Environment variables
- Scheduled tasks
- Connected repositories
- Memories (what Jules learned about your projects)
- Setup scripts and test commands
- Session patches

Several guides say the export runs through the **Jules Tools CLI**. Follow the steps on Google's [Migrate from Jules](https://antigravity.google/docs/migration/jules/) page.

## Watch out: secrets in plaintext

Google warns that the export writes **environment variables in plaintext**. If you stored API keys or database passwords in Jules:

1. Export into a folder **outside** any Git repository.
2. **Never commit** the export. Our guide on [keeping .env files out of Git](/blog/keep-env-files-out-of-git) shows how.
3. Move the secrets into a password manager or your new tool's secret store, then **delete the export**.
4. Consider **rotating** any key that has sat in a plaintext file.

## Moving to Antigravity

Antigravity is where Google wants Jules users to go. Know before you switch:

- **Nothing migrates automatically.** You set up your projects again.
- **Google hasn't published a feature-parity list**, so some Jules workflows may not have an exact match yet.
- Google also stopped serving its Gemini Code Assist IDE extensions to individual users earlier this year and points them to Antigravity too.

## Other options

If you'd rather not stay with Google, other cloud coding agents do similar work: GitHub's [Copilot cloud agent](/blog/github-copilot-cloud-agent-december-2026-updates), OpenAI's [Codex cloud tasks](/blog/codex-cli-cloud-tasks-terminal) and Cognition's [Devin, now also on iPhone](/blog/devin-iphone-ipad-app). Cline users face a similar deadline after [Replit bought Cline](/blog/replit-acquires-cline).

## Sources

- [Migrate from Jules](https://antigravity.google/docs/migration/jules/) (Google)
- [Google Will Shut Down Jules on December 31 as It Consolidates Around Antigravity](https://machineherald.io/article/2026-12/20-google-will-shut-down-jules-its-ai-coding-agent-on-december-31-as-it-consolidates-around-antigravity/) (The Machine Herald)
- [Google winds down Jules AI agent, folds its learnings into Antigravity](https://cryptobriefing.com/google-winds-down-jules-ai-antigravity/) (Crypto Briefing)
- [Google Jules Shutdown: Dates, Export and Antigravity](https://www.codesprintconsulting.com/blog/google-jules-shutdown) (CodeSprint Consulting)
