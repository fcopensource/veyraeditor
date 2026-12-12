---
title: IntelliJ IDEA 2026.3: Air, Java 28, worktrees and a new Home screen
description: IntelliJ IDEA 2026.3: JetBrains Air bundled for coding agents, Java 28, Git worktrees that copy your local setup, files in Kubernetes pods and 1,000+ fixes.
date: 2026-11-21
updated: 2026-12-12
category: Tech News
readingTime: 7
keywords: IntelliJ IDEA 2026.3, JetBrains Air, Java 28, IntelliJ worktrees, IntelliJ Home screen, JetBrains 2026.3, IntelliJ IDEA release, JetBrains news
---

JetBrains released **IntelliJ IDEA 2026.3 on November 5, 2026**, the last big update of the year for IntelliJ IDEA. JetBrains sums it up as a release that *"brings you Air, as well as an extension for Cursor and VS Code, debugging improvements, and support for the latest technologies in the Java ecosystem."* There's an agent story, like VS Code and GitHub this season, but there's also a long list of fixes for people who just write Java, Kotlin and Spring all day.

You can update from inside the IDE, through the free Toolbox App, with snap packages on Ubuntu, or by downloading from the JetBrains website.

## Air: agents inside the IDE

The headline is **JetBrains Air**, described as *"a new layer for agentic development."* In the IDE it ships as **Air in IDEs**, a plugin that gives you one place to start coding agents, follow what they're doing and review the changes they make. JetBrains' documentation calls it *"a workspace for running coding agents."*

A few practical points from the Air documentation:

- **It's bundled from 2026.3.** On 2026.2 you install the plugin from JetBrains Marketplace; on 2026.3 and later there's nothing to install. It's available in JetBrains IDEs except Android Studio.
- **It doesn't bring its own AI.** Agents come from what's already on your machine (Codex or Junie, for example, are detected automatically) or from an agent registry. Any agent that speaks the **Agent Client Protocol (ACP)** can plug in, and command-line agents run in their own terminal.
- **No separate license, no forced login.** *"The plugin does not require a separate license,"* it doesn't switch AI features on by itself, and you don't sign in to anything until you authorize an agent. Authorization can come from JetBrains AI, a third-party provider account, an API key or the agent's own sign-in flow.
- **Caveats.** Local models served through tools such as Ollama or LM Studio aren't supported. A Claude subscription can't authorize the Claude agent in the chat surface; you can use JetBrains AI or an Anthropic API key there, or run Claude Code in the terminal surface.

**Plan for this:** JetBrains says *"AI Assistant is no longer supported or updated after January 8, 2027."* It stays on Marketplace for 2026.3 and earlier, but without fixes, and JetBrains points users to Air instead, with a feature-mapping table and migration guide in the docs. If you'd rather not use Air, you can disable the plugin in the IDE settings.

## Better debugging, for people and agents

- **ij-debugger agent skill**: lets coding agents use the IDE's debugger.
- **Hibernate debugger**, and **Spring Security diagnostics** in HTTP responses.
- **HotSwap only where it can work.** The JVM can't reload some edits, such as changes to a class structure, a method or field signature, or inheritance. For those Java and Kotlin edits, the debugger now offers a restart instead of a HotSwap that would fail.
- **Virtual threads in thread dumps**, mounted and unmounted, in a single dump.

## Java 28 and the Java stack

- **Java 28** support.
- **Jakarta Persistence 4** and **Hibernate 8** support.
- **JaCoCo is the default coverage runner** for new Java run configurations. JetBrains' reasoning: it's the runner Gradle, Maven, CI systems and SonarQube already use, *"so coverage numbers in the IDE match the ones in your pipeline."*
- In Kotlin, a new inspection warns when `CancellationException` is caught in suspending code and not rethrown, with a quick fix. Converting Java to Kotlin now turns `@lombok.Data` classes into data classes.

Spring users also get "hundreds of fixes", including around 40 for JPA and Hibernate, half of them performance problems.

## Git worktrees that are ready to use

Git worktrees let you work on several branches at once, and they're how many people run coding agents side by side. JetBrains calls worktrees *"the most requested fix of this release."* They now work in multi-root projects, and you can open a merge request in a separate worktree.

The more useful change is copying your local setup. Here's how to create one, per the 2026.3 docs:

1. Open the **Worktrees** tab in the Git tool window (<kbd>Alt+9</kbd>) or choose **Git | Worktrees**, then click **New Worktree**. You can also right-click a branch and pick **New Worktree from '&lt;branch&gt;'**.
2. Choose the source branch (or **New branch**), the project name and the location. Don't put the worktree inside your current project folder.
3. Expand **Copy local project setup** and tick **Copy files listed in .worktreeinclude**. This copies uncommitted local files, such as IDE settings or `.env` files. The IDE can generate the file with suggested patterns, which use `.gitignore` syntax.
4. Optionally tick **Run setup script** and give an absolute path. It runs in the new worktree; if it fails or takes longer than 5 minutes you get a notification and the worktree is kept.
5. Click **Create and Open Worktree**.

Commit the `.worktreeinclude` file so every branch can reuse it. Careful with that file: it decides which uncommitted files get copied, so think twice before listing secrets. Our guide to [keeping .env files out of Git](/blog/keep-env-files-out-of-git) covers the basics.

## The Home screen, and files without a project

The old Welcome screen is now the **Home screen**, *"the starting point to your work with the IDE,"* which also appears when you close all projects. JetBrains lists **quick tasks and edits without opening a project** among the release highlights, and you can create a worktree straight from Home: hover over a recent project, click the **Version Control** icon and choose **New Worktree**.

## Files inside Kubernetes pods

With the Kubernetes plugin you can now **browse, open, edit, create, rename, delete and download files inside a running pod's container**. Open the **Services** tool window, expand your cluster, a pod and a container, then use the **Files** tab. Files open read-only; start typing and the IDE offers to unlock the file, and saving writes the change back to the container.

The limits are worth knowing: files up to **2 MB** open in the editor (larger ones must be downloaded), editing works only in **Linux containers**, and the IDE won't unlock symbolic links, files owned by another user, or files with setuid, setgid or sticky bits. If the file changed in the container after you opened it, your save is refused rather than overwriting it. The Kubernetes plugin requires an **Ultimate** subscription.

## Java and Kotlin outside JetBrains

JetBrains now offers **IntelliJ IDEA's Java and Kotlin for Cursor and VS Code** as an extension. That's a notable change of direction for a company whose IDEs used to be the only place to get its code intelligence.

## 1,000+ fixes and a few removals

The "What's fixed" post says 2026.3 *"ships over 1,000 bug fixes and over 300 performance fixes."* Highlights:

- **Fewer UI freezes** in Spring Boot inlay hints, JPA entity analysis, the Git Commit and Changes trees, Optimize Imports and more.
- **Maven delegation fixed**: with *Delegate IDE build/run action to Maven* on, builds no longer run `mvn install` every time, and now run the `process-test-classes` phase by default.
- **OpenSSH** now handles SSH connections, adding certificate authentication, hardware keys such as YubiKey, ProxyJump and X11 forwarding. GitLab accounts can connect with **OAuth**, and Git **SHA-256 repositories** are supported.

Two things to check: 2026.3 **sends error and UI freeze reports automatically**. JetBrains says file paths, URLs and usernames are removed first, and you can turn it off in **Settings | Appearance & Behavior | System Settings | Data Sharing**. Several **Big Data Tools** plugins (including Spark, Flink, Zeppelin and Databricks) are now deprecated and unmaintained; Big Data Tools Core and Remote File Systems stay supported.

## What this means for you

- **If you use AI Assistant**, try Air before January 8, 2027, or decide to stay on an unmaintained plugin.
- **If you use worktrees or agents**, set up a `.worktreeinclude` once and new worktrees open ready to build.
- **If your company restricts telemetry**, review the Data Sharing setting after upgrading.

## Sources

- [What's New in IntelliJ IDEA 2026.3](https://blog.jetbrains.com/idea/2026/11/whats-new-in-intellij-idea-2026-3/) (The JetBrains Blog)
- [What's fixed in IntelliJ IDEA 2026.3](https://blog.jetbrains.com/idea/2026/11/whats-fixed-in-intellij-idea-2026-3/) (The JetBrains Blog)
- [Air in IDEs overview](https://www.jetbrains.com/help/air-ides/air-overview.html) (JetBrains documentation)
- [Use Git worktrees](https://www.jetbrains.com/help/idea/2026.3/use-git-worktrees.html) (IntelliJ IDEA 2026.3 Help)
- [Kubernetes](https://www.jetbrains.com/help/idea/2026.3/kubernetes.html) (IntelliJ IDEA 2026.3 Help)
- [Run IntelliJ IDEA for the first time](https://www.jetbrains.com/help/idea/2026.3/run-for-the-first-time.html) (IntelliJ IDEA 2026.3 Help)
