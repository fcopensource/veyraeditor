---
title: Copilot code review adds dependency scans, severity filters and a billing change
description: Copilot code review can now flag vulnerable or oddly licensed dependencies and hide low-severity comments. Org billing becomes the default on December 30.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Copilot code review dependency vulnerabilities, Copilot code review license compliance, Copilot code review severity filter, Copilot code review billing December 30, GitHub Advisory Database pull request, Copilot code review settings, AI code review GitHub, Copilot AI credits code review
---

GitHub has made three changes to Copilot code review in the past three weeks. Reviews can now check new dependencies for known vulnerabilities and license problems, repository admins can hide low-severity comments, and from December 30 reviews on many organizations will be billed to the organization instead of the member. If your team uses Copilot as an automatic pull request reviewer, these change both what it says and who pays for it.

## Dependency vulnerability and license scans (public preview)

Announced on December 3, these two optional scans run as part of a normal Copilot code review. Both look at packages a pull request adds or updates. The goal is to catch a risky dependency in the pull request that introduces it, before it merges.

**Dependency vulnerabilities.** Copilot checks each added or updated package against advisories in the GitHub Advisory Database. Its comments name the advisories, their severity and the first patched version when there is one. Low-severity advisories are not reported.

**License compliance.** Copilot compares the license of each added or updated package with a built-in set of commonly allowed open source licenses, and comments when a license falls outside that set. Packages with no license information are not flagged.

There are limits you should know before relying on the license scan:

- It does **not** use your enterprise's own license policy. GitHub points enterprises that need to enforce a specific policy to its separate open source license compliance feature.
- It does not run on branches where a ruleset requires code review results before merging.
- GitHub's announcement does not list which package ecosystems are supported.

**Availability and cost.** Both scans are in public preview and "subject to change." They're available on Copilot Pro, Pro+, Max, Business and Enterprise. Each review that runs these scans uses AI credits on top of the credits a normal review uses, so turning them on everywhere will raise your usage.

**How to turn them on.** Both are off by default. In your organization or repository **Settings**, go to **Copilot**, then **Code review**, and turn on **Dependency vulnerabilities**, **License compliance** or both. A repository setting overrides the organization default, so you can try them on a few repositories first.

## Severity filters (generally available)

A common complaint about AI reviewers is noise: a pile of minor style comments that buries the one real bug. On December 9, GitHub added a repository setting that controls which comment severities Copilot code review posts:

- **Show all comments** (the default): high, medium and low.
- **Show medium and high:** low-severity comments are skipped.
- **Show high only:** only high-severity comments are posted.

The setting lives under the repository's **Settings**, then **Copilot**, then **Code review**, and changing it needs admin access to the repository. It's generally available on github.com wherever Copilot code review is available, on Copilot Pro, Pro+, Max, Business and Enterprise. If you do nothing, behavior stays the same.

## Billing will default to the organization on December 30

The third change affects budgets. GitHub announced on November 25 that, starting **December 30, 2026**, Copilot code reviews in organizations that haven't saved a billing choice will be billed to the organization that owns the repository. Today, in that situation, reviews requested by members with a paid Copilot license use the member's own Copilot entitlement.

The details:

- It applies to organizations and enterprises on Copilot Business or Copilot Enterprise that haven't picked a billing option for code review.
- Organization billing needs AI Credits paid usage. Accounts without paid usage enabled, with a billing lock or with no billable customer will be set to **Member** instead.
- Saved choices of Member or Organization stay as they are. The separate setting for members without a Copilot license doesn't change.
- Until the switch, unset settings show "Default (Member)" with a notice. To keep member billing, select **Member** in your enterprise or organization Copilot policy settings. If your enterprise manages the setting, an enterprise owner has to make the choice.

GitHub notes that organization billing "can increase your spending," which is the main reason to look at this before the end of the month.

## What it means for developers

Taken together, these updates move Copilot code review from a general-purpose AI commenter toward a configurable review gate. The dependency scans are the most useful part. Most teams already run Dependabot or a separate software composition analysis tool, but those tools usually report after merge or in a separate dashboard. A comment in the pull request that adds the package, with the patched version named, is more likely to get acted on.

Still, don't drop your existing tooling. The license scan uses GitHub's built-in list rather than your policy, it skips some protected branches, and both scans are in preview. Treat them as an early warning on top of what you already run, not a replacement.

The severity filter is worth trying right away on busy repositories. "Show medium and high" is a sensible starting point: it removes most nitpicks while keeping comments that may point to real bugs. Check after a few weeks whether anything important was filtered out.

For engineering managers and org admins, the billing change is the item with a deadline. Decide before December 30 whether reviews should come out of members' entitlements or the organization's AI credits. Then decide whether the extra credits for dependency scans are worth it on every repository, or only on services that ship to production. For broader context on where Copilot is heading, see our [GitHub Universe 2026 coverage](/blog/github-universe-2026-copilot-app) and our report on [programmatic tool calling in Copilot](/blog/github-copilot-programmatic-tool-calling).

## Sources

- [Copilot code review: dependency vulnerability and license compliance scans](https://blog.github.com/changelog/2026-12-03-copilot-code-review-dependency-scans/) (GitHub Changelog)
- [Severity filters for GitHub Copilot code review](https://blog.github.com/changelog/2026-12-09-filter-comments-by-severity-in-copilot-code-review-ga/) (GitHub Changelog)
- [Copilot code review billing will default to the organization](https://blog.github.com/changelog/2026-11-25-copilot-code-review-billing-will-default-to-the-organization/) (GitHub Changelog)
- [Configuring code review by GitHub Copilot](https://docs.github.com/copilot/how-tos/copilot-on-github/set-up-copilot/configure-code-review) (GitHub Docs)
