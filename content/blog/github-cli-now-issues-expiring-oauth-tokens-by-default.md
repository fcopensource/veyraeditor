---
title: GitHub CLI now issues expiring OAuth tokens by default for new sign-ins
description: From GitHub CLI 2.108, browser sign-ins with gh auth login get short-lived OAuth tokens unless you opt out.
date: 2026-12-22
category: Tech News
readingTime: 3
keywords: GitHub CLI, gh auth login, expiring tokens, OAuth device flow, gh auth token, gh auth setup-git, GitHub CLI 2.108, GitHub Enterprise Server
---

GitHub changed the default for new GitHub CLI sign-ins. Starting with GitHub CLI 2.108, a browser sign-in through `gh auth login` using the OAuth device flow requests short-lived access tokens. The changelog entry is dated December 16, 2026. For developers, a leaked CLI token should stop being useful sooner, and the CLI refreshes tokens itself, so daily use should look much the same.

## What changed

The feature itself is not new. The changelog notes that expiring tokens could be selected as an opt-in since October. The December change flips the default for new OAuth sign-ins. The CLI refreshes tokens when it needs them, so you can stay signed in while the lifetime of any single access token is limited.

The entry describes the browser device flow. It does not say how other sign-in paths behave, so do not assume the default covers every way of authenticating.

## Existing logins stay as they are

GitHub says existing credentials will not change on their own. To move an existing setup to expiring tokens, GitHub recommends signing out and signing in again:

```sh
gh auth logout
gh auth login
```

The `--expiring` flag on `gh auth login` is no longer needed. The changelog marks it as deprecated.

## Git over HTTPS and scripts

If you use Git over HTTPS, run `gh auth setup-git`. This registers GitHub CLI as the credential helper, which lets it refresh tokens for Git. GitHub recommends Git 2.46 or later. With that version, GitHub CLI can ask credential caching helpers not to store expiring tokens.

Scripts and CLI extensions need more care. If a script needs the CLI's access token, call `gh auth token` at the moment you need it. Do not save the value to a file or environment variable for later. The CLI refreshes the token it manages, but it cannot update a copy your script has already stored. A saved token will eventually fail.

## Availability and opting out

Expiring tokens are available on github.com, on ghe.com, and on GitHub Enterprise Server 3.23 and later. On older GitHub Enterprise Server versions, the CLI falls back to a non-expiring token.

The new default applies only to new OAuth sign-ins. Tokens you supply yourself are not affected.

If you need a non-expiring token, you can opt out in either of two ways:

- Run `gh auth login --no-expiring`.
- Set `expiring_credentials` to `disabled` in your GitHub CLI configuration.

The changelog does not mention pricing or plan limits for this change.

## How to try it

1. Check your version with `gh --version`. You need GitHub CLI 2.108 or later for the new default.
2. Sign out with `gh auth logout`, then sign in with `gh auth login`. Your old credentials are not converted automatically.
3. If you use Git over HTTPS, run `gh auth setup-git` and confirm you are on Git 2.46 or later.
4. Search your scripts, dotfiles, CI jobs and extensions for any saved CLI tokens. Replace them with a call to `gh auth token` made when the value is needed.

## What it means for developers

The trade-off is between a smaller exposure window and more places where things can break. A shorter-lived token reduces the damage from a token that leaks through a log file, a shared shell history or a copied config file. The cost shows up in automation. Any tool that copied the token once and kept it will stop working when the stored value expires, and the CLI cannot fix that for you.

Developers who should pay attention first are:

- People who run scripts or extensions that read the CLI token.
- Teams whose CI jobs or shared build machines run `gh auth login` and keep the resulting state around.
- Anyone who uses Git over HTTPS and relies on a credential cache.
- Teams on GitHub Enterprise Server releases earlier than 3.23, since those will still get non-expiring tokens.

Keeping the default is the better choice for most interactive laptop use, because the CLI handles refreshes. For shared machines, however, you should decide on purpose which setting you want instead of inheriting whichever one the CLI ships with. Opting out with `--no-expiring` or the `expiring_credentials` setting is reasonable where a token has to outlive a session, but that choice keeps the longer-lived exposure you are trying to reduce. Document the decision next to the rest of your automation setup.

## Sources

- [GitHub CLI: Expiring tokens by default for new sign-ins](https://blog.github.com/changelog/2026-12-16-github-cli-expiring-tokens-by-default-for-new-logins-ga/) (GitHub Changelog)
- [GitHub Changelog](https://blog.github.com/changelog/) (GitHub Blog)
