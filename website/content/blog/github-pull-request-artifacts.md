---
title: GitHub pull request artifacts: attach reports, screenshots and demos to a PR
description: GitHub now lets people, apps and AI agents attach Markdown or HTML artifacts to a pull request in a new Artifacts tab. How to turn it on and publish from the terminal, Actions or MCP.
date: 2026-12-23
category: Tech News
keywords: GitHub pull request artifacts, gh-pr-artifact, GitHub Artifacts tab, GitHub public preview December 2026, GitHub MCP Server artifacts, attach report to pull request, Copilot agent pull request, GitHub CLI extension
---

**GitHub pull requests now have an Artifacts tab, where people, apps and AI agents can attach reports and demos.** The feature entered public preview on December 15, 2026, and anyone on github.com can turn it on.

An artifact is a Markdown or HTML document attached to a pull request. Markdown artifacts can also include images and video.

## Why this is useful

A pull request comment is a poor place for a 200-line test report or a performance chart. Until now, teams pasted links to CI logs or wrote huge comments that buried the discussion.

Artifacts give that material its own tab. Typical uses:

- **Test and coverage reports** from CI.
- **Before and after screenshots** of a UI change.
- **Benchmark results** that show a change is faster.
- **An AI agent's plan or summary**, so a reviewer can see what the agent did and why.

That last one matters more every month. When a coding agent opens a pull request, the reviewer wants proof, not just a diff.

## How to turn it on

It is opt-in during the preview:

1. Click your profile picture on github.com.
2. Open **Feature preview**.
3. Enable **Pull Request Artifacts**.

## Three ways to publish

### 1. From the terminal

Install the official GitHub CLI extension (it needs `gh` 2.0 or later):

```bash
gh extension install github/gh-pr-artifact

gh pr-artifact publish 123 report.md   # attach report.md to PR #123
gh pr-artifact list 123                # see what is attached
gh pr-artifact edit ...                # update an artifact
```

### 2. From the REST API or GitHub Actions

Workflows, Agentic Workflows and Copilot automations can publish artifacts, so a CI job can attach its report to the pull request it tested. Don't confuse these with GitHub Actions workflow artifacts, the downloadable build files. PR artifacts are documents you read on the pull request page.

### 3. From an AI agent through MCP

GitHub MCP Server v2.3.0 or later has a `pull_request_artifacts` feature, so any agent that speaks MCP can read and write artifacts. That includes agents in Claude Code, Codex and Copilot.

## Known limits

- It is a **preview**, so the commands and API may change.
- One community report says JavaScript inside `<script>` tags doesn't run in HTML artifacts, while inline event handlers do. That is a user report, not official documentation, but don't plan on interactive HTML yet.

## Related

Issues got the same idea earlier: read our post on [GitHub issue artifacts](/blog/github-issue-artifacts-are-now-generally-available). And if you use the GitHub CLI, note that [new sign-ins now get expiring tokens](/blog/github-cli-now-issues-expiring-oauth-tokens-by-default).

## Sources

- [Pull request artifacts are now in public preview](https://blog.github.com/changelog/2026-12-15-pull-request-artifacts-public-preview/) (GitHub Changelog)
- [github/gh-pr-artifact](https://github.com/github/gh-pr-artifact) (GitHub)
- [Pull request artifacts are now in public preview: community discussion](https://github.com/orgs/community/discussions/214960) (GitHub Community)
