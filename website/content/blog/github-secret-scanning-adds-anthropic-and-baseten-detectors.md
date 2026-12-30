---
title: GitHub secret scanning adds Anthropic and Baseten detectors
description: GitHub secret scanning now detects Anthropic OAuth tokens and Baseten API keys, and push protection blocks the Anthropic tokens by default.
date: 2026-12-30
category: Tech News
readingTime: 4
keywords: github secret scanning, anthropic oauth token detection, baseten api key, github push protection, secret scanning detectors, leaked secrets github, github secret protection
---

GitHub has added detectors for Anthropic and Baseten credentials to secret scanning, so leaked keys of these types in your repositories now generate alerts. The change also turns on push protection by default for the Anthropic OAuth tokens, which means commits containing them can be blocked before they reach the remote. If your team uses either provider, this closes a gap that previously left those credentials to be found by other means.

## What changed

GitHub's changelog entry, dated December 26, 2026, describes the update as an expansion of secret scanning's detection coverage. It adds several detectors in one release:

- Anthropic OAuth access tokens, OAuth client secrets, and OAuth refresh tokens
- Baseten API keys
- LogicMonitor SCIM tokens
- Stone Pagamentos Transactional PRD API keys

The Anthropic and Baseten entries are the two that matter most for AI-focused teams. The changelog lists the secret type identifiers as `anthropic_oauth_access_token`, `anthropic_oauth_client_secret`, `anthropic_oauth_refresh_token`, and `baseten_api_key`. Those identifiers are what you will see in alert metadata and in filters.

The second change is about defaults. When push protection is enabled, it now blocks the three Anthropic OAuth secret types without any extra configuration. Before this release, the changelog implies these detectors were not part of the default push protection set. Teams that already run push protection will start seeing blocks on these token types without changing their settings.

## How the alerts work

The changelog distinguishes two alert types, and the difference affects who gets notified:

- **Partner alerts** go to the secret's issuer when a secret is found in a public repository. This happens through GitHub's secret scanning partnership program. For Baseten keys, GitHub reports the key to Baseten so it can be revoked or rotated.
- **User alerts** go to the repository owner or maintainers when a secret is found in one of their repositories.

So a Baseten key committed to a public repo is handled by the provider as well as by the repository team. A key in a private repo produces a user alert only, and the team has to rotate it.

## Availability and limits

GitHub says these updates are free for public repositories. For organization-owned private and internal repositories, the changelog says they are available with GitHub Secret Protection. The page does not state a price for that product, so check your organization's plan or GitHub's billing settings before assuming coverage.

The changelog does not describe any new API, CLI flag, or configuration option. Existing secret scanning and push protection settings apply. Nothing in the entry says whether the new detectors are limited to certain repository types beyond the public and private split above.

## How to check your setup

You do not need to change anything for the new detectors to run, but you should confirm that the relevant features are on for your repositories:

1. Open the repository or organization security settings and check that secret scanning is enabled.
2. Check that push protection is enabled. The Anthropic OAuth types will be blocked by default once it is.
3. Review the secret scanning alert list after the next scan. Filter for the new secret types to see whether any existing keys in your history were flagged.

If an alert fires for an Anthropic or Baseten key, rotate the key first, then check the access logs in the provider's console. Removing the secret from the file in a new commit does not remove it from git history, so the rotation step is the one that actually matters.

## What it means for developers

The practical effect is that the most common leak path for AI credentials gets a second line of defense. Many teams keep provider keys in `.env` files or CI variables and then copy them into a config file during debugging. Push protection catches some of those cases before they are pushed. The Anthropic OAuth token types are the notable addition here. OAuth tokens are often created by tools and integrations rather than typed by hand, so a developer may not realize one is sitting in a file.

Teams that build on Baseten or Anthropic should treat this as a reason to review their secret handling, not as a replacement for it. Scanning only covers patterns GitHub recognizes, and it works on the content that reaches GitHub. Keys can still leak through logs, chat tools, container images, or local files that never get committed. Secret managers, short-lived credentials where the provider supports them, and a regular rotation schedule remain the main controls. If you are looking for background on keeping credentials out of AI tooling, [this guide to keeping secrets out of AI workflows](/blog/keeping-secrets-out-of-ai) covers the broader pattern, and [this article on keeping .env files out of git](/blog/keep-env-files-out-of-git) covers the local side.

Who should care most:

- Maintainers of public repositories that call Anthropic or Baseten APIs, because partner alerts can lead to revocation.
- Platform and security teams in organizations that rely on GitHub Secret Protection, because the new defaults will change what push protection blocks.
- Developers who copy OAuth-based setups between machines, since those tokens are now blocked on push by default.

What to do next: confirm push protection is on for your organization, check whether any Anthropic or Baseten keys already appear in your alert history, and make sure your team knows how to rotate a key quickly. If a push gets blocked for one of these token types, treat the block as a real credential exposure and rotate the token rather than bypassing the check.

## Sources

- [Secret scanning adds Anthropic and Baseten detectors](https://blog.github.com/changelog/2026-12-26-secret-scanning-adds-anthropic-and-baseten-detectors/) (GitHub Changelog)
- [GitHub Changelog](https://blog.github.com/changelog/) (GitHub Blog)
- [The GitHub Blog](https://blog.github.com/) (GitHub)
