---
title: VS Code 1.152 Insiders: Integrated Browser theming, Markdown comment threads
description: The 1.152 Insiders build adds theme control for Integrated Browser pages, PR review threads in Markdown files, and saved Debug Console filter presets.
date: 2026-12-18
category: Tech News
readingTime: 4
keywords: VS Code Insiders, VS Code 1.152, Integrated Browser theme, Markdown comment threads, Debug Console filters, VS Code release notes, pull request review in editor
---

The Insiders build 1.152 of Visual Studio Code, with entries dated December 16, 2026, changes three areas that matter day to day: how the built-in browser looks, how review comments show up in Markdown files, and how you filter the Debug Console. None of these features ships in the stable channel yet, so they are worth testing now and checking again before they reach your daily driver.

## What changed

The first change is to the Integrated Browser. Pages you open inside the editor can now follow your system or VS Code theme, or you can pin them to light or dark mode regardless of the editor setting. The linked GitHub issue is titled after the goal of having the Integrated Browser respect the VS Code color theme.

The second change affects the Markdown editor. Comment threads from any comment controller are now listed there, including pull request review threads. According to the entry, you can view and respond to those threads directly in the editor, so you do not have to leave the Markdown document to follow the discussion. This is useful for teams that keep design docs, runbooks, or changelogs in Markdown and review them through pull requests.

The third change is for debugging. You can save named Debug Console filter presets in your settings and apply them from the filter menu. The same entry set also adds a match count for the active filter, and pressing Escape in the filter box clears it. If you switch between noisy log streams, saved presets spare you from retyping the same filter.

The build also includes smaller debugging changes. Disconnect Single Session lets you detach from one session in a compound launch while the others keep running. The Variables view can show hexadecimal values when the debugger supports value formatting. The Disassembly editor supports Go to Address. A source breakpoint can now clear its condition and hit-count expressions without removing log messages.

Other entries in the same release notes cover the Agents window, Dev Containers, and editor layout. Dev Container idle timeout is now 15 minutes, and idle-stopped containers appear as stopped rather than failed. You can pick a maximum width for chat messages and the input box. The editor title toolbar no longer stops at nine actions.

## Availability, pricing, and limits

These changes appear in the Insiders channel, which is the preview build of VS Code. The release notes say the Insiders notes continue to evolve as new features are added, so entries can change or be removed before a stable release. The page was last updated on December 17, 2026.

The release notes do not list pricing, licensing changes, or platform limits for these features. Do not assume a feature in Insiders will behave the same in the stable build. The entries also do not say which debugger or extension must support a given feature. The value formatting change, for example, depends on the debugger implementing that part of the Debug Adapter Protocol. The entry applies only when your debugger supports value formatting.

## How to try it

Install the Insiders build from the VS Code Insiders page, which the release notes link to, and keep your stable copy for daily work. To check the Markdown comment threads, open a Markdown file that has review comments in a pull request. To check preset filters, set a filter in the Debug Console and use the filter menu to apply a saved preset. The release notes do not give a settings key for presets, so check the settings UI for the current name rather than copying one from an article.

## What it means for developers

The Integrated Browser change is small, but it removes a mismatch between the browser and the editor around it. If you use the browser for local app checks, set it to match your editor so screenshots and visual checks look the same as the code around them. If you test colour contrast, a fixed light or dark page setting is more predictable than inheriting the editor theme.

The Markdown comment change matters most for teams that review documentation in pull requests. Seeing threads in the editor reduces tab switching, but it also places review discussion closer to the document itself. Decide whether your team wants to resolve those threads in the editor or stay in the pull request interface. The answer affects how you set up review habits.

The Debug Console presets are useful for anyone who repeats the same filter across sessions. The risk is that saved presets live in settings, so a shared settings file can carry internal log patterns to other people. Review your settings before you commit them to a repository.

Who should care most? Developers who write a lot of Markdown reviews, people who debug services with noisy logs, and teams that rely on the built-in browser for quick checks. Everyone else can wait for stable, since the release notes make clear that Insiders changes can move.

What to do next: install Insiders, test the three changes on your own projects, and report problems in the VS Code GitHub repository, which the release notes link to. Then decide whether the changes are worth moving to stable when they arrive.

## Sources

- [Visual Studio Code 1.152 (Insiders)](https://code.visualstudio.com/updates/v1_152) (Microsoft, Visual Studio Code)
