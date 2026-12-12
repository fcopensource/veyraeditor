---
title: GitHub Actions now blocks pull_request_target by default in public repos
description: Since December 2, public repos block pull_request_target workflows unless a policy allows them. What breaks, how to fix it, and other GitHub security changes.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: pull_request_target blocked, GitHub Actions pull_request_target, GitHub Actions event policy, pwn request, GitHub Actions security December 2026, expiring user access tokens GitHub Apps, secret scanning workflow logs, SHA-256 Git repositories GitHub
---

Since December 2, 2026, GitHub Actions blocks workflows triggered by `pull_request_target` in public repositories unless an Actions event policy explicitly allows them. If a bot that labels pull requests, posts preview links or comments on contributions suddenly stopped running, this is the likely reason. The change targets "pwn requests," a misconfiguration behind several supply-chain compromises, and it arrived in the same few weeks as other GitHub changes to tokens, secret scanning and Git itself.

## What changed

`pull_request_target` runs a workflow in the context of the base repository, with the base repository's `GITHUB_TOKEN` and access to its secrets. That is by design: it lets maintainers label or comment on pull requests from forks. The workflow file itself comes from the default branch, so on its own the trigger does not run fork code.

The danger starts when such a workflow checks out the pull request's head commit and then builds, tests or installs it. Any Makefile, package script or config file in the pull request then runs with secrets in reach. GitHub's documentation calls this pattern a "pwn request" and says it "has been the root cause of multiple supply-chain compromises."

GitHub's response is a default event policy. For public repositories that have no applicable Actions event policy, `pull_request_target` workflows are now blocked. GitHub ran the rule in evaluate mode first, held two two-hour brownouts on November 9 and November 16, and began permanent enforcement on December 2.

## Who is affected

- **Affected:** public repositories on GitHub Free, GitHub Team and GitHub Enterprise Cloud.
- **Not affected:** private and internal repositories, and GitHub Enterprise Server.
- **Already configured:** if your organization or repository already has an Actions event policy that applies, that policy still wins. The default does not override it.

## What to do

Open **Policy insights** to see which workflow runs were blocked. Then decide workflow by workflow:

1. **Switch to `pull_request` where you can.** It fires on the same events but runs fork code with a read-only token and no secrets. Most CI test jobs belong here.
2. **Split the workflow** when you need both untrusted code and secrets. Run the build or test under `pull_request`, and keep the privileged step (commenting, labeling, deploying a preview) in a separate workflow that treats the results as data.
3. **Explicitly allow `pull_request_target`** in an Actions event policy only for workflows you have checked. Policies can target specific workflow files, so you don't have to open the trigger for the whole repository.

GitHub's guidance is to allow the event only after confirming the workflow won't execute untrusted pull request code with access to secrets or a privileged token. Restrict `GITHUB_TOKEN` permissions, don't save caches from these runs, and use isolated, ephemeral runners if you self-host.

A typical unsafe shape looks like this. The `ref` line is the problem, because the next step runs code from the fork:

```yaml
on: pull_request_target

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - run: make test
```

If a job like this only runs tests, changing the trigger to `pull_request` and removing the `ref` line is usually the whole fix. GitHub's docs also describe an `allow-unsafe-pr-checkout` input for `actions/checkout` that permits checking out a fork's head ref here; use it only when that code is never executed.

## Other GitHub security changes this month

**Expiring user tokens become mandatory for new apps.** Starting January 5, 2027, newly registered GitHub Apps and OAuth apps on GitHub.com and GHE.com can only issue expiring user access tokens. The opt-out is going away. These tokens expire after eight hours, and the app uses its refresh token to get a new one without asking the user to sign in again. Existing apps and tokens issued before that date are not changed. If you plan to register a new app, check that your auth library handles the refresh flow.

**Secret scanning reads Actions logs.** As of December 8, secret scanning can raise alerts for supported provider secrets that appear in workflow logs, filtered as `location:actions-logs`. It is for GitHub Enterprise Cloud customers with GitHub Secret Protection or GitHub Advanced Security, off by default, and enterprise owners turn it on under **Policies > Advanced Security**. Only runs that finish after it is enabled are scanned, and an alert does not remove the secret from the log. Rotate the credential.

**SHA-256 repositories in public preview.** Since December 3, you can choose SHA-256 instead of SHA-1 when creating a repository on github.com through the web UI or API. The choice can't be changed later and existing repositories stay on SHA-1. You need Git 2.30 or later, and any tooling that parses object IDs must accept 64-character hashes as well as 40-character ones.

## What it means for developers

The `pull_request_target` block is the most disruptive item, but it mostly breaks workflows that were risky to begin with. Maintainers who copied a "run tests on fork PRs with secrets" recipe years ago are the ones who will notice. The fix is usually small, and the brownouts and insights view gave teams a month to find affected runs. Before you add an allow policy to make an error go away, read the workflow and check whether it ever runs code from the pull request. If it does, an allow policy just puts the old exposure back.

The token change follows the same idea from another direction. Long-lived credentials are the common thread in most recent supply-chain incidents, and GitHub keeps shortening their lifetime: eight-hour user tokens for new apps, secret alerts on CI logs, and on the npm side, the planned end of direct publishing with 2FA-bypass tokens in January ([details here](/blog/npm-bypass-2fa-tokens-publishing-january-2027)). If your own workflows still depend on a personal access token pasted into repository secrets, this is a good time to list them and see which can move to `GITHUB_TOKEN`, a GitHub App or OIDC. For keeping credentials out of commits in the first place, see [keeping .env files out of Git](/blog/keep-env-files-out-of-git).

SHA-256 is lower priority for most teams. Old tools that assume 40-character hashes are the main reason to wait.

## Sources

- [GitHub Actions will block pull_request_target by default in affected public repositories](https://github.blog/changelog/2026-12-02-github-actions-will-block-pull-request-target-by-default-in-affected-public-repo/) (GitHub Changelog)
- [pull_request_target blocked by default starting December 2](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2/) (GitHub Changelog)
- [Securely using pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target) (GitHub Docs)
- [Require expiring user tokens for new GitHub Apps and OAuth apps](https://github.blog/changelog/2026-12-04-require-expiring-user-tokens-for-new-github-apps-and-oauth-apps-ga-ga/) (GitHub Changelog)
- [Secret scanning alerts for GitHub Actions workflow logs](https://github.blog/changelog/2026-12-08-secret-scanning-alerts-for-github-actions-workflow-logs/) (GitHub Changelog)
- [SHA-256 Git repositories are now in public preview](https://github.blog/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/) (GitHub Changelog)
