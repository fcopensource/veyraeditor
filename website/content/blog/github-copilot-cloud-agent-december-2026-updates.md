---
title: GitHub Copilot in the cloud gets a terminal, port forwarding, Tailscale and your own dotfiles
description: GitHub's Copilot cloud agent can now open a terminal, preview your running app, reach private networks through Tailscale, load your personal skills from dotfiles and fix review comments with Agent Merge.
date: 2026-12-23
category: Tech News
keywords: GitHub Copilot cloud agent, Copilot coding agent, Copilot dotfiles, Copilot port forwarding, Copilot Tailscale, Agent Merge, Copilot custom agents, GitHub Copilot December 2026, Copilot skills
---

**GitHub has given its Copilot cloud agent a set of new tools this month.** The cloud agent is the version of Copilot that works on its own in a cloud machine: you give it an issue, it writes the code and opens a pull request. Now you can look inside that machine, test what it built, and bring your own setup.

## 1. A terminal and a file browser (December 15)

You can now **open a terminal in Copilot's cloud environment** and **browse, upload and download files**. Where to find the terminal:

- **github.com:** Open workbench → New workbench tab → Terminal
- **GitHub Mobile:** the "…" menu → Terminal
- **Copilot app:** Toggle panel → Terminal

Useful when you want to run a command yourself, check a log or grab a file Copilot made.

## 2. Test the app it built, from your own device

**Port forwarding** gives you a private URL to a web app running in Copilot's environment. Only you can open it, after signing in. It works in the Copilot app, VS Code, github.com and GitHub Mobile, and is rolling out to all Copilot plans through December.

So you can click through the new page Copilot built before reviewing a single line of code.

## 3. Reach your private network with Tailscale

If Copilot needs a staging database or an internal API, you can connect it to your **Tailscale** private network. Add an Agents secret named `COPILOT_TAILSCALE_AUTH_KEY` to the repository or organisation, and use Tailscale's access rules to limit what it can reach.

Give it the **least** access it needs: a staging environment, never production.

## 4. Your personal setup, everywhere (December 17)

Many developers keep personal Copilot **skills, custom agents and instructions** in a local `~/.copilot` folder. Until now those only worked on your own machine. The cloud agent can now read a **`.copilot` folder from your dotfiles repository**:

1. Create a personal dotfiles repository, or reuse the one you use for Codespaces.
2. Put your `.copilot` folder in it, with the same layout as your local one.
3. Go to `github.com/settings/copilot/coding_agent`, pick the repository and turn on **"Sync your customizations to the cloud"**.
4. Check what synced at `github.com/copilot/customize`, under **Installed**.

Your custom agents also show up in the agent picker when you start a cloud session on github.com. It's live on github.com and GitHub Enterprise Cloud, with Enterprise Server support coming in version 3.25.

## 5. Agent Merge fixes review comments (December 15)

**Agent Merge** lets Copilot get a pull request ready to merge. It used to fix only failing Actions workflows and merge conflicts. Now it can also address:

- **Copilot code review comments**
- **Human review comments**
- **Code scanning alerts** from GitHub Advanced Security

You choose which kinds Copilot fixes. Organisation owners can switch it on across many repositories with one pull request policy. Usage is billed to whoever opened the pull request, and it's on all **paid** Copilot plans.

## The pattern

Coding agents are moving to the cloud, and every vendor is adding ways to watch and steer them. This month alone brought [Devin on iPhone](/blog/devin-iphone-ipad-app), the [Jules shutdown](/blog/google-jules-shutdown-antigravity) and [pull request artifacts](/blog/github-pull-request-artifacts) for agents to attach their reports.

## Sources

- [New ways to build and test with Copilot in the cloud](https://blog.github.com/changelog/2026-12-15-new-ways-to-build-and-test-with-copilot-in-the-cloud/) (GitHub Changelog)
- [Customize GitHub Copilot in the cloud with dotfiles](https://blog.github.com/changelog/2026-12-17-sync-your-copilot-customizations-to-the-cloud-with-dotfiles/) (GitHub Changelog)
- [Agent Merge in the cloud adds review fixes and easier rollout](https://blog.github.com/changelog/2026-12-15-agent-merge-in-the-cloud-adds-review-fixes-and-easier-rollout-at-scale/) (GitHub Changelog)
