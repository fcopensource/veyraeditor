---
title: GitHub Copilot adds programmatic tool calling in public preview
description: Copilot can now write a short JavaScript program that chains tool calls in one step. Here's how it works and how to enable it in the CLI, app, VS Code and SDK.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: GitHub Copilot programmatic tool calling, Copilot run_program tool, programmaticToolCalling setting, Copilot CLI 1.0.123, Copilot SDK programmatic tool calling, chat.copilot.programmaticToolCalling.enabled, reduce Copilot token usage, Copilot agent tool calls
---

On December 10, GitHub released programmatic tool calling for Copilot as an opt-in public preview. Instead of returning to the model after every tool call, Copilot can now have the model write a small JavaScript program that makes several tool calls in a row and hands back only the final result. If you use Copilot for long, tool-heavy agent tasks, this changes how many round trips it makes and how much of your context window fills with intermediate output.

## How it works

In a normal agent loop, each tool call is a separate round trip. The model asks for a tool, Copilot runs it, the full output goes back into the conversation, and the model decides what to do next. For a task like "check these 40 files and list the ones that still import the old logger," that can mean dozens of calls. Each one adds tokens to the context and time to the run.

With programmatic tool calling turned on, Copilot exposes a new tool called `run_program`. The model can use it to submit a short JavaScript program that chains dependent calls, loops over a list of items, filters large outputs and returns only what matters. GitHub's changelog lists three benefits: multi-step work finishes faster, the context window stays cleaner, and predictable workflows use fewer tokens.

GitHub doesn't publish benchmark numbers or savings figures in the announcement. How much you gain will depend on the task. The feature helps most when a job is mechanical and repetitive. It helps less when each step needs the model to look at the result and think before moving on.

## The security model

Letting a model write and run code sounds risky, so the details matter here. According to GitHub, programs run locally in a restricted JavaScript environment built into the Copilot runtime. The changelog says these programs have "no direct access to your filesystem, network, or shell outside Copilot's existing tools."

In practice, a program can only do what Copilot's normal tools already let the agent do, and it goes through the same checks. Every program, and every tool call made from inside it, still passes through your permission prompts, hooks and sandbox settings. A rule that blocks a shell command in a regular session also blocks it inside a program.

The Copilot SDK changelog adds a related detail for people writing their own tools. External tool definitions can now carry an optional `idempotent` hint. It tells the runtime that a programmatic call can safely be run again if its result was lost in a crash. The hint does not change permission checks.

## Availability

Programmatic tool calling is in public preview on all GitHub Copilot plans and is off by default. On Copilot Business and Copilot Enterprise, access follows your organization's existing Copilot policies, so an admin policy can still keep it unavailable.

It works in four places, each with a minimum version:

- **Copilot CLI 1.0.123 or later:** run `/settings programmaticToolCalling on`, or switch on `programmaticToolCalling` under **Behavior** in `/settings`. Then restart the CLI. Version 1.0.123 shipped on December 8.
- **Copilot app 1.7.0 or later:** go to **Settings**, then **Experimental**, and turn on **Programmatic tool calling**. It applies only to new sessions.
- **Visual Studio Code 1.150.0 or later:** enable `chat.copilot.programmaticToolCalling.enabled` in Settings. It applies to new and resumed sessions.
- **Copilot SDK 2.0.11 or later:** set `tools.programmaticToolCalling.enabled` to `true` in your session options.

For SDK users there's a catch. The SDK changelog says sessions don't get the feature unless they opt in, and the opt-in has to be supplied again after a cold resume. If your service restores sessions from storage, add the setting to the resume path as well as the create path. The same option can also be changed on a running session through `session.rpc.options.update`, under `tools`.

The SDK changelog also flags source-level changes in the typed SDKs. Rust adds a `programmatic_tool_calling` field to `SessionUpdateToolOptions`. Go adds `ProgrammaticToolCalling` to `copilot.SessionToolOptions` and `rpc.SessionUpdateToolOptions`. Java adds a `programmaticToolCalling` component to its `SessionUpdateToolOptions` record. Code that builds those types positionally may need small edits when you upgrade.

## Other Copilot CLI changes this week

Programmatic tool calling arrived alongside a fast run of Copilot CLI releases. Version 1.0.124 (December 9) made Computer Use available on Linux and added per-platform sandbox filesystem rules. Version 1.0.125 (December 11) added `copilot sessions list` with `--json` output and keeps remote MCP servers connected when an OAuth token expires and can be refreshed. Version 1.0.123 also tightened automatic read-only shell approval, so more shell constructs now go to permission review. That fits with the new feature: as agents chain more calls without stopping, the permission layer has to catch more.

## What it means for developers

This is GitHub moving Copilot's agent toward "code as the plan." Many agent tasks are loops in disguise: read each file, run a check, collect the failures. Asking the model to describe that loop once, as a program, is cheaper and less error-prone than asking it to make 40 separate decisions. It also keeps raw tool output out of the conversation, which helps on long sessions where context fills up and quality drops.

Here's what to watch:

- **Start with mechanical tasks.** Bulk searches, file inventories and repetitive refactors are the best fit. For debugging work where each result changes the next step, the classic loop may still give better results.
- **Check your permission setup first.** The feature inherits your permission prompts, hooks and sandbox rules. If those are loose today, programmatic calls will be loose too. If they're strict, expect more prompts until you tune them.
- **Review what the program did, not just the answer.** One summarized result can hide a mistake in the middle of a loop. When a run touches many files, look at the actual changes before you trust the summary.
- **Treat it as a preview.** It's off by default, and GitHub hasn't published limits on program size, run time or call counts. Don't build production automation on SDK behavior that may still change.

If you're an admin on Business or Enterprise, decide whether to allow it before developers start asking. For background on the newer Copilot surfaces this feature runs in, see our [GitHub Universe 2026 coverage](/blog/github-universe-2026-copilot-app).

## Sources

- [Programmatic tool calling in GitHub Copilot](https://blog.github.com/changelog/2026-12-10-programmatic-tool-calling-in-github-copilot/) (GitHub Changelog)
- [GitHub Copilot CLI changelog](https://raw.githubusercontent.com/github/copilot-cli/main/changelog.md) (GitHub)
- [GitHub Copilot SDK changelog](https://raw.githubusercontent.com/github/copilot-sdk/main/CHANGELOG.md) (GitHub)
