---
title: GitHub issue artifacts are now generally available
description: GitHub issue artifacts reached general availability on GitHub.com, so teams can attach agent-written plans, research, links and HTML files to an issue.
date: 2026-12-14
category: Tech News
readingTime: 4
keywords: GitHub issue artifacts, gh issue artifact, GitHub CLI, GitHub Copilot app, AI coding agents, GitHub issues, GitHub Enterprise Server 3.25
---

GitHub has moved issue artifacts to general availability. Teams can now attach outputs from coding agents, such as plans, research notes, links and HTML mockups, directly to an issue, where they stay with the work as it changes. The GitHub changelog post dated December 10, 2026 is the primary source for the launch details.

## What changed

Issue artifacts are named pieces of content attached to an issue. GitHub lists four types: Markdown documents, plans, named links, and HTML files. The HTML type covers self-contained documents such as interactive prototypes, visualizations, flowcharts and diagrams.

The general availability release adds three things. You can view artifacts in full-screen mode. You can create, edit and view HTML artifacts inside the GitHub Copilot app. You can also create an issue from a Slack thread with the GitHub Slack app, and the thread is attached to the issue as an artifact. GitHub says Microsoft Teams support is coming later.

There are three ways to create an artifact. On GitHub.com, open an issue and select the Add artifact button. In the GitHub Copilot app, ask the session to produce something like a plan or an HTML mockup, and GitHub attaches whatever the session creates to the issue. Any other agent or tool that uses GitHub CLI can run the `gh issue artifact` command to create, edit, list, view, download and delete artifacts.

Artifacts also keep history. When you edit one, GitHub saves a new version. The web interface lets you view older versions but not restore them. The docs say you can restore an earlier version with `gh issue artifact edit --restore-version`, and that the restore is saved as a new version, so nothing is lost.

## Availability and limits

According to the changelog, issue artifacts are available on GitHub.com for GitHub Free, GitHub Team and GitHub Enterprise Cloud. GitHub Enterprise Server support is planned for version 3.25. GitHub Enterprise Cloud with data residency is planned for early 2027.

The changelog does not state any pricing change, so the feature appears to be included in those plans. Check your plan's terms before relying on it for a specific use.

The public docs page still describes the feature as being in public preview and lists availability as GitHub.com and GitHub Enterprise Cloud only. It does not mention the Free or Team plans. This conflicts with the changelog, which describes general availability and includes Free and Team. The docs may not have been updated yet, so confirm the current status on GitHub before you roll it out widely.

Two operational details matter for automation. The `gh issue artifact` commands need GitHub CLI 2.103.0 or later, according to the docs. Deleting an artifact is permanent and also removes its version history. HTML artifacts open in source view on GitHub.com. You have to select Preview to render them, and that preview runs user-provided code in a restricted sandbox. GitHub warns that the code may send its contents to external sites.

## How to try it

Start with a single issue. Open it on GitHub.com, select Add artifact, and attach a Markdown plan or a link to a design thread. Then check how the artifact looks to the people who will read it. If you use agents, install GitHub CLI 2.103.0 or later and check that `gh issue artifact` runs in your environment. Then have the agent write its plan to an artifact instead of a comment, so the plan can be edited and versioned.

If your team works in Slack, try creating an issue from a thread. The thread then becomes an artifact, so the discussion stays linked to the work.

## What it means for developers

Issue artifacts give agent output a home that is not a chat window or a pull request description. A plan attached to an issue can be reviewed, edited and versioned. That makes it easier to see what an agent intended before it writes code, and to compare that intent with what shipped.

The trade-offs are mostly about governance. HTML artifacts can run code when previewed, so teams should set rules about which agent-generated HTML can be opened and by whom. Artifacts are also a new place where sensitive context can end up, such as internal research or links to private threads. Treat them like comments in terms of access and review. Enterprise Server users will have to wait for version 3.25, and data residency customers wait until early 2027.

If you run coding agents against GitHub issues, the next step is to decide on a convention: which artifact types agents should create, what they should be named, and who reviews them. The version history is useful only if people actually read the diffs between versions. For teams on Enterprise Server or with data residency requirements, the rollout is a later decision, not a current one.

## Sources

- [Issue artifacts are now generally available](https://blog.github.com/changelog/2026-12-10-issue-artifacts-ga/) (GitHub Changelog)
- [Using artifacts with issues](https://docs.github.com/issues/tracking-your-work-with-issues/using-issues/using-artifacts-with-issues) (GitHub Docs)
