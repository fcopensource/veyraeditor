---
title: Visual Studio 2026 18.13 adds custom Copilot agents, a Profiler subagent and local code review
description: The December update for Visual Studio 2026 brings custom Copilot agents, chat steering, debugger UI automation, local code review, HTTP file upgrades and big Roslyn speedups.
date: 2026-12-13
category: Tech News
readingTime: 5
keywords: Visual Studio 2026 18.13, Visual Studio December update 2026, Visual Studio custom Copilot agents, Profiler subagent, Visual Studio local code review, HTTP files GraphQL Visual Studio, Stash Staged Only, Visual Studio release notes
---

Microsoft shipped Visual Studio 2026 version 18.13.0, the December update, on December 8. It is a large release: Copilot gets custom agents and a new chat experience, the debugger can drive your app's UI, Git tooling gains a local code review, and HTTP files pick up GraphQL and Windows authentication. Here are the parts most developers will notice.

## Copilot: custom agents and a new chat

The biggest change for teams using GitHub Copilot is **AI Customization**. You can now create, edit and delete custom agents inside Visual Studio:

- Workspace agents live in `.github\agents` in your repository, so they can be shared through source control.
- Personal agents live in `%USERPROFILE%\.copilot\agents`, a folder Copilot CLI also reads.
- Agents can be delegated to as subagents.

You can also create instruction files such as `copilot-instructions.md` from the IDE. The release notes say this never overwrites existing files or adds them to your projects.

A **new Chat experience** is available as a preview option ("Use new Copilot chat experience"). Its headline feature is **Steer**, which lets you add direction while a response is still running instead of stopping and starting again. MCP tools can now ask for structured input through forms, and file and symbol links in responses jump to your code.

For administrators, Copilot Chat now honours a managed policy that blocks bypassing tool permissions, and a local preference cannot override it.

Microsoft also reports that in its tests the Copilot session list loaded about 40% faster and a long session opened about 60% faster.

## Debugging with agents

Two debugging additions stand out:

- **Profiler subagent.** Copilot can hand performance investigations to a built-in Profiler. It uses CPU profiling by default and allocation analysis when you ask for it.
- **Debugger Agent UI automation.** The agent can take screenshots, read the UI tree and interact with controls, using UI Automation for desktop apps and Playwright for web apps. It can replay a workflow to check that a fix works.

Smaller wins: you can reorder Watch expressions with Alt+Shift+Up/Down or drag-and-drop, Copilot-evaluated expressions show up in Autos grouped by stack frame, and Just My Code has a toggle on the Exception Settings toolbar.

## Git and code review

- **Local code review (preview).** Select a commit in the Git Repository window and choose **Review changes since this commit**. You can comment, ask Copilot to address comments and group changes before you commit.
- **Pull request reviews** gain **Apply suggestion** for code suggestions in comments and **Suggest a Fix**, which sends a comment to Copilot Chat.
- **Stash Staged Only** stashes staged changes and leaves the rest in place. It needs Git 2.35 or later.
- Checked-out PR details now open by default in a docked window.

## HTTP files and web tooling

If you test APIs with `.http` files, this release has a lot for you. Nested variables resolve, hovering shows variable values, JSON chaining supports `$[0].ID` and `[*]` projections, and gzip and deflate responses are decoded. Adding the header `X-Request-Type: graphql` sends an inline GraphQL query, with JSON variables after a blank line. A bare `Authorization: Negotiate` or `NTLM` header opts a request into Windows authentication.

One change needs care: the HTTP editor now **accepts self-signed, expired and hostname-mismatched certificates automatically**, so it no longer verifies server identity. Microsoft's own advice is to send sensitive data only to endpoints you trust.

The HTML editor adds IntelliSense for new elements such as `<camera>`, `<microphone>` and `<model>`, and F12 on a class or ID now jumps to its CSS, SCSS or LESS definition.

## .NET, C++ and editor updates

- **Roslyn** namespace lookup is faster in large compilations. In a synthetic benchmark, declaration diagnostics dropped from 3.88 s to 0.86 s at 32,000 files and from 14.48 s to 1.57 s at 64,000 files. Microsoft notes results will vary.
- **NuGet** credential providers now run before the manual sign-in prompt.
- **CMake** projects switch configuration modes when you add or remove `CMakePresets.json`, without reopening the folder. The linker gains `/WARNUNUSEDLIBS`, which warns about unused libraries.
- The **Markdown editor** follows local links with F12, pastes images as relative links and supports Ctrl+B and Ctrl+I.
- **Testing:** Test Explorer can run tests while another app is being debugged, and tests can read environment variables from `launchSettings.json`.
- **Extension authors** can publish to the Marketplace with VsixPublisher using Visual Studio or browser sign-in instead of a personal access token.

There is one known issue: the IncrediBuild component cannot be added on Visual Studio 2026.

## How to update

Open Visual Studio 2026 and choose **Help → Check for Updates**, or use the Visual Studio Installer. If you skipped November, note that the 18.12.2 servicing release fixed a long list of CVEs across .NET, ASP.NET Core and Visual Studio, so staying current is worth it for security alone. That same 18.12 line is also the one that [removed Live Share from Visual Studio](/blog/live-share-removed-visual-studio-2026).

## Sources

- [Visual Studio 2026 release notes](https://learn.microsoft.com/en-us/visualstudio/releases/2026/release-notes) (Microsoft Learn)
