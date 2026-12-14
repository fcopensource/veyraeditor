---
title: VS Code 1.151 Insiders adds modal links, Agent Host test results and diff review
description: VS Code 1.151 Insiders adds modal link opening, access keys in custom dialogs, Agent Host test results and a diff-view option for Copilot edits.
date: 2026-12-14
category: Tech News
readingTime: 4
keywords: VS Code 1.151, VS Code Insiders, Copilot edits diff view, VS Code Agent Host, middle-click links VS Code, VS Code access keys, VS Code release notes, Copilot chat edits
---

The Insiders build of Visual Studio Code 1.151 adds several small changes to chat, dialogs and the Agent Host. The most useful for day-to-day work are a middle-click option for opening links in a modal editor, a way to attach test results to a local Agent Host session, and a setting that lets you review Copilot chat edits in a side-by-side or inline diff instead of the inline view. The entries are dated December 8 and December 9, 2026, and this is a preview build, not stable.

## What changed

The December 9 entries cover four items. Each one links to a GitHub issue in the `microsoft/vscode` repository.

**Middle-click links open in a modal editor.** You can now middle-click a link in Chat or in the Markdown editor to open it in a modal editor, so your editor layout stays the same. The release notes name the setting `workbench.editor.openLinksInModalOnMiddleClick` (issue #351652).

**Access keys in custom dialogs.** On Windows and Linux, holding Alt and pressing a button's access key now activates that button in custom dialogs (issue #352067). This is an accessibility fix. Keyboard users get the same mnemonic behaviour in VS Code's own dialogs that they expect from native ones.

**Test results for local Agent Host sessions.** You can attach test results to a local Agent Host session from the editor window. You can also use **Fix Test Failure** to ask the agent to investigate a failing test (issue #352585). This tightens the loop between running tests and handing failures to an agent.

**Diff view for Copilot chat edits.** A new option lets you review chat edits in the diff editor instead of inline. You can choose a side-by-side or an inline diff layout (issue #295212). The change request was titled as a setting to make side-by-side the default for Copilot changes. The release notes describe the option as a choice of layout, so check the Settings editor in your build for the exact default and the setting name before you rely on it.

The December 8 entries are smaller. The notebook Accessible View now announces the position of the current cell and lets you move between output cells. The experimental workspace editor in the Agents window warns when another workspace uses the same folders. Closing an experimental workspace or group editor with unsaved changes now prompts you to save, discard or cancel. The Modern and Modern Color icon themes also get more consistent JavaScript, TypeScript and TSConfig icons.

## Availability, pricing and limits

The page describes this as the 1.151 Insiders release, and the notes say they keep changing as new features land. Because the build is a preview, a feature listed here may change or not ship in the stable release. The page does not mention pricing, usage limits or platform requirements beyond the Windows and Linux note for access keys. Do not assume the Alt access-key behaviour exists on macOS. The page does not say it does.

The release notes also link to the commit log and the closed issues for the 1.151 milestone. Use those if you need to see exactly what changed in a given entry.

## How to try it

Install the Insiders build of VS Code, then open a chat or a Markdown file with links and try middle-clicking one. To check the diff option, open the Settings editor and search for diff settings related to chat edits. The release notes do not give a full walkthrough for the Agent Host test integration, so start from a local Agent Host session, attach a failing test run, and see what the Fix Test Failure action offers. For background on earlier releases in this series, see [our coverage of VS Code 1.147](/blog/vs-code-1-147-november-2026).

## What it means for developers

The modal link and access-key changes are low risk. If you read a lot of chat output or work with the keyboard, they remove small friction. The access-key change matters most for teams with keyboard-only or screen reader workflows, since it brings custom dialogs in line with the mnemonic behaviour people already use.

The diff-view option is the change most teams should look at. Inline review is fast for small edits, but it can be hard to read when a change touches many lines. A side-by-side view gives a clearer before-and-after, and the new option means you do not have to switch layouts every time. Because the feature is only in Insiders right now, treat it as something to test on your own projects before you change a team's habits.

The Agent Host test attachment is worth a trial if you already use agents for debugging. Feeding real test output into a session is more reliable than pasting logs into a chat. Still, the feature is limited to local Agent Host sessions in the editor window, so it will not help with cloud-based runs or CI results. Check the scope before you plan any workflow around it.

Next steps are simple. Install the Insiders build on a spare machine or profile, try the diff option on a real Copilot edit, and file issues on the linked GitHub threads if something does not behave as described. Watch the stable release notes before you change defaults in a shared settings file.

## Sources

- [Visual Studio Code 1.151 (Insiders)](https://code.visualstudio.com/updates/v1_151) (Visual Studio Code)
