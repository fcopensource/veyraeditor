---
title: Claude Code in December 2026, sandbox hides saved logins and more
description: Claude Code's December releases stop sandboxed commands reading SSH and cloud logins, ask before mv in accept-edits mode and add Entra ID sign-in.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Claude Code changelog December 2026, Claude Code sandbox SSH credentials, sandbox.credentials.preset, Claude Code accept edits mv, Claude Code 2.1.341, Claude Code Entra ID login, Claude Tag Slack generally available, Claude Code Remote Control default, lockedEffortLevel
---

Anthropic shipped Claude Code releases almost every day in the first half of December, from 2.1.336 on December 3 to 2.1.346 on December 11. Most entries are fixes, but several change default behavior in ways that can break scripts or surprise teams. The biggest one: sandboxed commands no longer read your saved SSH and cloud logins unless you allow them.

## Sandboxed commands lose access to saved logins (2.1.341)

Version 2.1.341 (December 9) changed the sandbox so that sandboxed commands "no longer read saved SSH, cloud and similar logins by default." The change addresses a familiar agent risk. A coding agent running shell commands could read a private key or a cloud credentials file and leak it, whether by mistake or because a prompt injection told it to. Hiding those files by default shrinks what a compromised session can reach.

If a workflow needs one of those logins, you have two options listed in the changelog:

- Allow a specific path with `sandbox.filesystem.allowRead`.
- Turn the protection off entirely by setting `sandbox.credentials.preset` to `"none"`.

Allowing one path is the safer choice. If your agent runs `git push` over SSH or cloud CLIs such as `gcloud` or `aws` inside the sandbox, check that they still work after updating, and add a narrow rule for the files they need if not.

Claude Desktop admins get extra notes. Hiding saved logins is paused in Desktop except when telemetry is off, or on third-party providers where Claude Code's own settings turn on the sandbox. Version 2.1.345 also restored access in the Code tab when the sandbox is turned on only by `allowedWorkspaceFolders`.

## Other sandbox and permission changes

Several releases tightened how Claude Code asks for permission:

- **Accept-edits mode asks before every `mv`** (2.1.340, December 8). Headless, background and scheduled runs in that mode now need an allow rule such as `Bash(mv *)`. If you run `claude -p` jobs in accept-edits mode that move files, add the rule or they will stop.
- **Auto mode checks edits to hook scripts** (2.1.346). Auto mode now reviews Claude's edits to scripts that your `PreToolUse` and `PermissionRequest` hooks run. This closes an obvious gap: an agent that can rewrite the hook that approves its actions can approve anything.
- **Auto mode ignores approvals from skill, command and agent hooks** (2.1.345). Hooks in your settings and plugins can still approve.
- **`claude -p` fails when auto mode can't check an action** (2.1.340). Headless and SDK runs exit with code 1 and `is_error: true`. Setting `CLAUDE_CODE_DISABLE_UNCHECKED_ACTIONS_ERROR=1` opts out.
- **On Linux, the sandbox uses your system's `bwrap` and `socat`** even if other versions come first on `PATH` (2.1.346, listed as breaking). Managed settings `sandbox.bwrapPath` and `sandbox.socatPath` override this.
- **macOS can allow new repositories** in the sandbox with `sandbox.allowNewRepositories`, so sandboxed commands can clone or create git repositories inside your project (2.1.346).

There's also a Windows warning in 2.1.341: remove any `PreToolUse` hook that doubles backslashes, because it can make `rm` delete the wrong files.

## Account and Remote Control safeguards

Version 2.1.339 (December 7) added a prompt before a conversation continues on a different account or organization than the one it started on, with options to exit, change login or continue in a copy. `CLAUDE_CODE_DISABLE_ACCOUNT_DIALOG=1` turns the dialog off. Version 2.1.341 extends this to `claude -p`, which is rolling out to stop before continuing another account's or API key's session unless you pass `--allow-account-switch`.

The same release changed Remote Control to ask in the terminal before turning on by default. Admins can still enable it at startup with `remoteControlAtStartup` in MDM or `managed-settings.json`.

## Enterprise sign-in and admin controls

For larger organizations, December added:

- **Microsoft Entra ID (Foundry) and Workforce Identity (Vertex AI) sign-in** in `/login` (2.1.345), for organizations managed in Anthropic's Enterprise Admin Console. It replaces using `az` or `gcloud` credentials. Admins must register the redirect address ending in `/gateway-sign-in/callback` with their identity provider before people update, or sign-in fails. Google sign-in for Vertex AI organizations arrived in 2.1.340.
- **`lockedEffortLevel`** in managed settings (2.1.340), so admins can fix the effort level for the organization.
- **`customHeadersHelper`** (2.1.341), a command that adds HTTP headers to model requests for gateways that need short-lived tokens.
- **Hooks and status lines pushed from the Enterprise Admin Console** (2.1.336).
- **`OTEL_LOG_SYSTEM_PROMPTS`** (2.1.346), which adds custom and appended system prompts to OpenTelemetry trace spans. It's off by default.

Version 2.1.345 also moved Claude Tag in Slack from beta to generally available on Team and Enterprise plans. It renamed `/release-notes` to `/changelog`, with the old name still working, and pointed `claude login` and `claude logout` to `claude auth login` and `claude auth logout`.

## What it means for developers

The theme of these releases is clear: tighter defaults around credentials, file moves and self-approval. Each one targets a known way agents go wrong. Agents read secrets they shouldn't, they move files in unattended runs, and an agent can weaken the hooks meant to restrain it. Our guide on [keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai) covers the same problem from the developer's side.

The cost is friction, mostly in automation. Before updating, check three things in any CI or scheduled job that runs Claude Code:

1. Does it need SSH keys or cloud credentials inside the sandbox? Add a narrow `allowRead` rule.
2. Does it run in accept-edits mode and move files? Add a `Bash(mv *)` allow rule.
3. Does it resume sessions created under a different account or API key? Plan for the new stop, or pass `--allow-account-switch` deliberately.

Interactive users will mostly notice an extra prompt now and then. Pin versions in CI if you can't review the changelog before each update, because Claude Code is shipping several releases a week.

## Sources

- [Claude Code changelog](https://code.claude.com/docs/en/changelog) (Anthropic)
