---
title: npm 2FA-bypass tokens lose publish rights in January 2027: how to move to trusted or staged publishing
description: npm plans to stop direct publishing with 2FA-bypass tokens in January 2027. Here is how staged publishing, batch approval and trusted publishing replace them.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: npm bypass 2FA token, npm staged publishing, npm stage publish, npm trusted publishing, npm granular access token January 2027, npm batch approval, stage-only npm token, npm supply chain security
---

If your CI publishes to npm with a granular access token set to bypass two-factor authentication, that setup has a deadline. GitHub says it is targeting January 2027 to remove direct publishing through 2FA-bypass tokens, which would leave them able to read private packages and stage a release, but not make one public. In the last two weeks npm shipped two changes that make the switch easier: batch approval for staged releases on November 30 and a new view of which organizations can maintain your packages on December 10.

## Why npm is doing this

A token that can publish without a second factor lets anyone who steals it push a malicious version straight to every user of the package. GitHub describes restricting these tokens as "closing one of the largest credential-based attack surfaces on the registry," and it is doing it in phases:

- **Phase 1 (announced July 31, 2026):** 2FA-bypass tokens can no longer perform sensitive account and package actions without an interactive 2FA challenge. That covers creating or deleting tokens, changing package access, maintainers or trusted publishing settings, and managing org and team membership.
- **Phase 2 (targeted for January 2027):** these tokens lose direct publish rights. A package version only goes public after a human approves it with 2FA.

The change applies to npm granular access tokens only. GitHub personal access tokens, GitHub App tokens and `GITHUB_TOKEN` in Actions are not affected.

## Option 1: trusted publishing

GitHub's first recommendation is [trusted publishing](https://docs.npmjs.com/trusted-publishers), where your CI proves its identity to npm through OIDC and no long-lived token is stored anywhere. Two recent rules are worth knowing before you set it up:

- Since October 2, a new trusted publishing configuration expires 48 hours after creation unless it is used for a successful publish in that window. Create it right before your first real release.
- npm rejects trusted publishing tokens from GitHub Actions `pull_request_target` and `issue_comment` events. Publish from `push`, `release` or `workflow_dispatch` instead.

## Option 2: staged publishing

Staged publishing adds a review step. CI submits a version, and a maintainer approves it with 2FA, either in the CLI or on npmjs.com. It needs npm CLI 11.15.0 or later, Node.js 22.14.0 or later, publish access to the package and 2FA on your account.

The commands:

```bash
# in CI: submit the version for review (no 2FA needed)
npm stage publish

# as a maintainer: review and approve
npm stage list
npm stage view <stage-id>
npm stage download <stage-id>
npm stage approve <stage-id>
```

For a brand-new package, staging publishes a public placeholder version, `0.0.0-stage`, while the real contents stay private until approval. Existing packages simply hold the staged version back.

Staging also works with trusted publishing, so you can combine OIDC in CI with a human approval step.

### Stage-only tokens

If you can't move to OIDC yet, npm added a **"Read and write (stage only)"** permission for granular tokens in September. A stage-only token can run `npm stage publish`, but npm rejects a direct `npm publish` from it even if it is set to bypass 2FA. The swap is: create the token, replace the old secret in your workflow, and change `npm publish` to `npm stage publish`. Note that the token can still move dist-tags and deprecate versions, so treat it as sensitive.

### Batch approval for monorepos

Approving each package separately made staged publishing painful for monorepos, and packages could go live before their dependencies. Since November 30, npm's Staged Publishing Plans let you group up to one version per package into a batch and release it with a single 2FA approval. On npmjs.com you can approve or reject up to 100 versions at once. Each version reports its own status, and if one fails the others still succeed; nothing is rolled back. GitHub notes batch actions are rolling out gradually, so they may not appear on every account yet.

## Check who else can publish your package

The December 10 change adds an **Organizations** section to package settings on npmjs.com. It lists every organization that has access to your package and lets you remove them. Organization access stays in place even when that organization's teams have no members, so old grants can sit there unnoticed. Since every direct maintainer has equal control over access, GitHub recommends reviewing this list regularly. The section only shows for maintainers with direct access, not those who get access through an org team.

## What it means for developers

If you only install packages, nothing changes for you directly. Fewer long-lived publish tokens in CI means fewer ways for a worm to reach the packages you depend on.

If you maintain packages, check your release pipeline now rather than in January. Search your workflows and CI settings for `NPM_TOKEN` or `NODE_AUTH_TOKEN` and find out what kind of token is behind each one. For single-package projects on GitHub Actions, trusted publishing is usually the least work and removes the secret entirely. For monorepos or teams that want a human gate, staged publishing with batch approval is now practical.

The trade-off is speed. A release now needs a maintainer with 2FA to be available, which can slow down fully automated pipelines and makes the release process depend on more than one person. In exchange, a leaked CI token can no longer ship a malicious version on its own. For most packages that is worth it.

While you are in your CI settings, look at the other credentials stored there too. If a token is ever exposed in a log or a commit, rotate it. Don't assume deleting the commit fixed it ([why that matters](/blog/keep-env-files-out-of-git)).

## Sources

- [Restricting npm bypass-2FA granular access tokens](https://github.blog/changelog/2026-07-31-restricting-npm-bypass-2fa-granular-access-tokens) (GitHub Changelog)
- [npm install-time security and GAT bypass2fa deprecation](https://github.blog/changelog/2026-07-08-npm-install-time-security-and-gat-bypass2fa-deprecation) (GitHub Changelog)
- [Stage-only npm tokens for safer automation](https://github.blog/changelog/2026-09-18-stage-only-npm-tokens-for-safer-automation) (GitHub Changelog)
- [Unvalidated npm trusted publishing configurations now expire](https://github.blog/changelog/2026-10-02-unvalidated-npm-trusted-publishing-configurations-now-expire/) (GitHub Changelog)
- [npm batch approval releases for staged packages](https://github.blog/changelog/2026-11-30-npm-batch-approval-releases-for-staged-packages/) (GitHub Changelog)
- [View and remove organization access to your npm packages](https://github.blog/changelog/2026-12-10-view-and-remove-organization-access-to-your-npm-packages/) (GitHub Changelog)
- [Staged publishing for npm packages](https://docs.npmjs.com/staged-publishing) (npm Docs)
