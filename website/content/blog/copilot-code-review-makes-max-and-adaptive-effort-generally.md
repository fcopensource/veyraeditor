---
title: Copilot code review makes Max and Adaptive effort generally available
description: GitHub moved Max and Adaptive review effort and three scans out of preview, and cut Adaptive automatic review prices by 30% until December 31.
date: 2026-12-19
category: Tech News
readingTime: 5
keywords: GitHub Copilot code review, Copilot Adaptive review effort, Copilot Max review effort, Secret Protection AI Scan, Copilot dependency vulnerabilities, Copilot license compliance, GitHub Copilot pricing, automatic code review
---

GitHub has moved several Copilot code review features out of public preview, including the Max and Adaptive review effort levels. Automatic reviews that run at Adaptive effort also cost 30% less for pull requests dispatched between December 15 and December 31, 2026. Teams that already run Copilot on pull requests should check which effort level their settings use, because the default changes in January.

## What changed

GitHub's changelog covers five features that are now generally available: Adaptive review effort, Max review effort, Secret Protection AI Scan, Dependency vulnerabilities, and License compliance. The first two control how much work Copilot spends on each review. The other three are scans that run during a review.

Adaptive picks an effort level for each pull request. It looks at the complexity and risk of the change and chooses Lite, Balanced, or Max. Each review shows which level was picked, and you can still choose a level yourself when you request a review. Adaptive never goes above the maximum effort level set for your enterprise, organization, or repository.

Max is the most thorough option. According to the changelog, it runs several independent review passes using models from different providers, then merges their findings into one review. It is meant for risky changes, such as edits to authentication logic or to a shared library used by several services. The changelog says Max takes longer and uses more AI credits than Lite or Balanced. It also says the maximum effort setting controls where Max can run.

The Secret Protection AI Scan checks the lines a pull request adds for exposed secrets. It covers two kinds of secrets. Known formats are matched with deterministic methods such as regular expressions, using detectors built with GitHub's secret scanning partners. Secrets without a recognizable format are found with LLMs and a GitHub model built for secret detection. The scan is off by default.

The dependency and license scans run when a pull request adds or updates a package. The dependency check compares the package against advisories in the GitHub Advisory Database and names the advisories, their severity, and the first patched version when one exists. Low-severity advisories are not reported. The license check compares the package license against a built-in list of commonly allowed open source licenses. It does not use your enterprise's license policy, so teams with strict policies need the separate open source license compliance feature. Both scans are off by default.

## Pricing and the holiday discount

The 30% discount applies to automatic Copilot code reviews that run at Adaptive effort and are dispatched from December 15 through December 31, 2026, Pacific time. The offer ends at 23:59 PT on December 31. It applies no matter how or when automatic review was turned on. Manual reviews and automatic reviews at Lite, Balanced, or Max are not eligible. Users who sign up after the promotion starts can still get it. GitHub links to separate terms and conditions for the full offer details.

GitHub also gives rough per-review AI credit estimates: about $0.25 with Lite, $1.50 with Balanced, and $10 with Max. These are averages, and GitHub points to its documentation for typical ranges. The changelog also says each additional review, including automatic reviews on new pushes, uses credits again. The dependency and license scans add to the credits a review uses, and Secret Protection AI scans use a separate Secret Protection AI credit allocation.

There is one change to watch. On January 14, 2027, GitHub's built-in default review effort changes from Balanced to Adaptive. The default applies only when no other setting decides the level. Those settings include a level chosen for a specific review, the level of the pull request's previous review, and saved levels in personal, repository, organization, or enterprise settings. Adaptive can choose Max where your maximum allows it, so credit use could rise for teams that rely on the default. To keep Balanced, set it explicitly as your review effort level.

The changelog also notes that Max, Adaptive, and scan settings saved during the preview now apply even in organizations that had preview features turned off. Those organizations may see higher AI credit use after this change.

## How to try it

To get the discount, turn on automatic review and set Adaptive as the review effort level. The changelog links GitHub's documentation for both steps. To test Max on one pull request, select Max from the Reviewers bar when you request a review. To enable a scan, open your organization or repository settings, go to Copilot, then Code review, and turn on the scan you want. The scans are off by default, so you need to enable each one.

## What it means for developers

Adaptive is the most useful option for teams with mixed pull requests. Small docs and style changes do not need the same review depth as changes to authentication or shared code. The main risk is credit use. Adaptive may choose Max when the maximum setting allows it, and every extra review on a new push costs credits again. Teams with a credit budget should set a maximum effort level for each repository, then watch usage for a few weeks before relying on the default.

The discount is the easiest way to test Adaptive. It only covers automatic reviews at Adaptive effort, and only through December 31. If your team wants to try it, turn on automatic review with Adaptive now. Review the results, then decide whether to keep the setting before the January default change. Do this before January 14 if you want to keep Balanced, since the default changes then.

The security scans are separate choices, and each needs its own setting. The secret scan is the most useful for teams that handle API keys or tokens in code, since it also catches secrets that have no known pattern. The dependency and license scans help teams that add packages often, but the license check uses GitHub's built-in list and not your company's policy. Teams with compliance rules should still use the dedicated license feature. Also check whether your existing secret scanning and dependency tools already cover these cases. Running more than one tool can create duplicate comments and extra cost.

For a related look at Copilot dependency checks, see our earlier article on [Copilot code review dependency scans](/blog/copilot-code-review-dependency-scans).

## Sources

- [Copilot code review: Max, Adaptive, security scans generally available, new 30% off discount](https://blog.github.com/changelog/2026-12-15-copilot-code-review-max-adaptive-security-scans-and-holiday-discount/) (GitHub Changelog)
