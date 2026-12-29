---
title: Codex CLI 0.180.0 adds effort flags to codex exec and auto approval review
description: Codex CLI 0.180.0 lets local codex exec and codex review runs set effort, verbosity and reasoning summary from the command line.
date: 2026-12-29
category: Tech News
readingTime: 4
keywords: Codex CLI, codex exec, codex review, OpenAI Codex, approval review, reasoning effort, MCP progress, terminal AI agent
---

OpenAI's Codex changelog lists Codex CLI 0.180.0, dated 2026-12-23. The release gives local `codex exec` and `codex review` runs direct control over reasoning settings, and it changes the default approval path for many workspace-write sessions. If you run Codex in scripts or CI, both changes affect how repeatable your runs are.

## What changed

The headline addition is a `--effort` flag for `codex exec` and `codex review`. Local runs also accept `--verbosity` and `--reasoning-summary`, so you can set those three options per invocation instead of relying only on whatever defaults the CLI picks.

The changelog also says local `codex exec` commands gained controls for service tier, approval reviewer, web search and memory reads. Those options were previously not exposed on that path in the same way, so scripts that needed a specific setup had to work around them.

Approval handling changed too. For eligible workspace-write sessions, automatic approval review is now the default. Explicit reviewer choices and managed policies still take precedence, according to the same entry. If your team has a managed policy, the default change should not override it, but you should confirm that on a test machine before rolling out 0.180.0.

Long-running MCP tasks now show live progress. The changelog says Codex can follow such a task to completion and display its progress in the TUI and in `codex exec`. Before this, a long MCP call in a non-interactive run gave you little feedback until it finished.

The release has smaller changes as well. Users can start a new session, resume a thread by name or ID, or open settings while a turn is running. Markdown file links in split view open local documents and media in their desktop apps. The bug fixes include a `/export` problem that dropped messages from partially loaded history, earlier context compaction that now counts incoming prompt text, and Linux sandbox fixes for symlinks and bind mounts.

## Availability and pricing

The package is published on npm as `@openai/codex`. To install this exact release:

```bash
npm install -g @openai/codex@0.180.0
```

The changelog does not list pricing, usage limits or plan requirements for these features. I did not find that information on the pages I opened, so check your plan's terms before assuming any particular service tier or review behavior is included.

## How to try it

Check the accepted values before you add the flags to a script. The changelog names the options but does not list the allowed values for `--effort`, `--verbosity` or `--reasoning-summary`, and I could not confirm them from the documentation pages I opened. Run this on 0.180.0:

```bash
codex exec --help
codex review --help
```

Once you have the valid values, set them explicitly in a test job, for example a nightly review run, and compare the output and run time against your current setup.

To check the MCP progress change, start a long-running MCP tool call from `codex exec` and watch the output. Then run the same task on your previous version to see the difference.

## What it means for developers

Setting effort per run is useful for CI, because it turns a hidden default into a value you can review in version control. Higher reasoning effort usually means more work per turn, so a pipeline that runs on every pull request may need a lower setting than a weekly deep review. Pin the flag in the script rather than depending on the default, so a future CLI release does not silently change your results.

The automatic approval review default deserves the most attention. Teams that ran workspace-write sessions with a fixed approval flow should test whether the new default changes which actions are prompted, approved or blocked. Pay particular attention to explicit reviewer settings and managed policies, because the changelog says those choices are respected. If you are unsure, set the reviewer explicitly in your config until you have verified behavior.

The MCP progress change mainly helps people who run long tool calls outside the TUI. If your scripts wait on MCP tasks, you can now see whether a job is still moving, which should make timeouts and hung runs easier to diagnose.

Practical next steps:

- Pin `@openai/codex@0.180.0` in a test environment, not your main pipeline, and run your current Codex jobs against it.
- Read the `--help` output and record the accepted values for effort, verbosity and reasoning summary.
- Review your approval settings and managed policy files before relying on the new default.
- Re-run one long MCP task and confirm the progress output appears where your tooling expects it.

For earlier coverage of the Codex CLI, see our article on [Codex CLI cloud tasks in the terminal](/blog/codex-cli-cloud-tasks-terminal).

## Sources

- [Codex changelog](https://developers.openai.com/codex/changelog) (OpenAI)
- [Codex CLI command reference](https://developers.openai.com/codex/cli/reference) (OpenAI) — checked for the new flags; it did not document them at the time I opened it
