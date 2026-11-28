---
title: Claude Code comes to Veyra Studio, in a panel beside your code
description: Chat with Claude Code next to your editor in Veyra Studio. Sign in with one click, ask about the code you've selected, and approve every edit as a diff before it happens. Free in Veyra; it uses your own Claude account.
date: 2026-11-28
category: Product
readingTime: 4
keywords: Claude Code, Claude Code in editor, Claude Code panel, Claude Code Windows, AI coding assistant, Veyra Studio, lightweight code editor, Claude Code alternative to VS Code
---

**Claude Code now has its own panel in Veyra Studio.** Press <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>C</kbd> (<kbd>⌥⌘C</kbd> on a Mac), or click the sparkle on the right edge, and a chat opens beside your code. You ask in plain English; Claude reads your project, proposes changes, and makes them when you say yes.

![The Claude Code panel in Veyra Studio: a request to add types, the file Claude read, its proposed edit shown as a diff that was allowed, and the answer](/blog/claude-code-panel.png)

It arrives in the next Veyra Studio update.

## Sign in with one click

The first time, the panel shows **Sign in with Claude**. One click opens Claude's own sign-in page in your browser; when you're done, the panel notices and unlocks by itself. Nothing to type, no terminal commands to remember.

![The Claude Code panel before signing in: a greeting and a Sign in with Claude button](/blog/claude-code-sign-in.png)

Veyra never sees your password or your sign-in: it's Claude Code's own sign-in, the same one it uses in a terminal. Claude Code works with a Claude Pro, Max, Team or Enterprise plan, or an Anthropic Console account. If Claude Code isn't installed yet, the panel installs it with Anthropic's official installer, in a terminal so you see every step.

## Ask about the code in front of you

- **Select some code and ask.** The selection is attached to your message automatically, with the file name and line numbers, so Claude knows exactly what you mean.
- **Right-click → Ask Claude About This** (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>K</kbd>) puts the selection in the chat box for you to finish the question.
- **Right-click → Fix with Claude** sends the errors and warnings the editor shows for that code, and asks Claude to fix them.

Answers stream in as Claude writes them, with a Copy button on every code block.

## Nothing changes without your OK

Every step Claude takes shows up as a line you can follow: *Read src/cart.ts*, *Searched for "total"*, *Ran npm test*. Click a file name to open it.

Before Claude edits a file or runs a command, the panel asks: you see the exact change as a diff, or the exact command, with **Allow**, **Allow all edits** and **Deny**. When an edit is allowed, the file reloads in your editor right away.

You choose how careful Claude should be:

- **Ask before edits:** Claude asks before every edit and command (the default).
- **Edit automatically:** edits happen without asking; commands still need your OK.
- **Plan only:** Claude reads and plans, and changes nothing.

Pick the model too (Opus, Sonnet or Haiku), and press **Stop** or <kbd>Esc</kbd> to stop a turn at any time.

## Conversations you can come back to

Each project keeps its own list of conversations. Open one from the history button and keep going where you left off: Claude remembers the whole conversation.

## How it works

The panel runs **Claude Code**, Anthropic's coding agent, on your computer with your own account, in the same streaming mode Anthropic's Agent SDK uses. Veyra shows what Claude Code is doing and passes your answers back; it doesn't add its own AI, and it doesn't send your code anywhere else. Like the rest of Veyra, the editor itself still has no tracking.

[Download Veyra Studio](/download) to try it when the update lands.

*Claude and Claude Code are trademarks of Anthropic. Veyra Studio works with Claude Code but isn't made or endorsed by Anthropic.*
