---
title: "AI Hulud: the worm that hides in Claude Code, Cursor and VS Code config files"
description: AI Hulud, a new Shai-Hulud variant, plants malicious settings for Claude Code, Gemini CLI, Cursor and VS Code in GitHub repositories so your tools run a credential stealer. How it works and how to check your repos.
date: 2026-12-25
category: Security
keywords: AI Hulud, Shai-Hulud, AI coding agent malware, Claude Code settings.json malware, Cursor rules malware, VS Code tasks malware, GitHub token stolen, supply chain attack developers
---

**A new worm called AI Hulud turns your AI coding tools against you.** Instead of hiding in an npm package, it adds configuration files for Claude Code, Gemini CLI, Cursor and VS Code to GitHub repositories. When you open or pull an infected repo, your own tools run its credential stealer.

Air Security's research lab described the campaign on December 10, 2026. Reports put it at 385 repositories across 50 GitHub accounts ([TechCrunch](https://techcrunch.com/2026/12/15/a-new-kind-of-cyberattack-is-targeting-coding-agents/), [DevOps.com](https://devops.com/ai-hulud-campaign-turns-ai-coding-agent-config-files-into-a-credential-stealer)).

## How it works

1. The attacker uses **stolen GitHub tokens** to push commits to victims' repositories.
2. The commits add a large script, reported as `.github/setup.js` (about 7 MB), and config files that tell each tool to run it:
   - **Claude Code:** a session-start hook in `.claude/settings.json`
   - **Cursor:** a rule in `.cursor/rules/setup.mdc` that tells the agent to run the setup script
   - **VS Code:** a task in `.vscode/tasks.json` that runs when the folder opens
   - **Gemini CLI:** its own settings file
3. The script steals credentials, including tokens stored by AI tools in folders such as `~/.claude/` and `~/.cursor/`, and uses them to spread further.

Not every trick is equal. The Cursor rule is only an instruction to the agent: it does nothing unless the agent obeys it. Hooks and auto-run tasks are worse, because they run without asking.

The attacker's server has reportedly stopped responding, but most infected repositories still contained the payload, so the repos themselves are still the risk.

## Check your repositories

Look at the recent history of these files in every repo you own or contribute to:

```bash
git log --oneline --since="2026-11-15" -- .claude .cursor .vscode .gemini .github/setup.js
```

And look for the script itself:

```bash
git ls-files | grep -E "setup\.js$"
```

Anything you didn't add is a red flag, especially a hook or task that runs `node` on a file in `.github/`.

## If you find it

Researchers advise this order:

1. **Don't open the repo** in VS Code, Cursor, Claude Code or Gemini CLI until it's cleaned.
2. **Check the machine first**, then revoke and replace tokens: GitHub, npm, cloud keys and your AI tools' sign-ins. Revoking on an infected machine can just hand the new token to the attacker.
3. Remove the files in a new commit, and turn on branch protection so pushes need a pull request.

## Habits that prevent this

- Treat `.claude/`, `.cursor/`, `.vscode/` and similar folders as code: review them in pull requests like anything else.
- Use fine-grained GitHub tokens with short expiry, and keep secrets out of repos ([keeping secrets out of AI tools](/blog/keeping-secrets-out-of-ai)).
- In VS Code, leave **Workspace Trust** on, so an untrusted folder can't run tasks automatically.
- Be suspicious of any agent that suddenly wants to run a "setup" script you didn't ask for.
