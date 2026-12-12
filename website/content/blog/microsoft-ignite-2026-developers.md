---
title: Microsoft Ignite 2026 for developers: Code 2, Copilot on local models and agent sandboxes
description: Ignite 2026 for developers: MAI Code 2 in GitHub Copilot, Copilot Fusion routing to local models, Windows containment for coding agents, Windows Server 2028.
date: 2026-11-21
updated: 2026-12-12
category: Tech News
readingTime: 7
keywords: Microsoft Ignite 2026, MAI Code 2, Code 2 Flash, GitHub Copilot Fusion, Windows Server 2028, Microsoft-Decision-1.1, Copilot local models, Microsoft Execution Containers, agent security, Windows for developers
---

Microsoft Ignite 2026 ran **November 17–20** in San Francisco and online. Satya Nadella's keynote line was *"Copilot is the new OS for work"*, and most of the show was about AI agents at work. Underneath the business headlines there's a lot for developers: new coding models, Copilot that can use models on your own PC, and Windows features built to keep coding agents in check. Here's the developer cut, with how to try the parts you can try today.

## New coding models: Code 2 and Code 2 Flash

Microsoft introduced **Code 2**, its *"new flagship family of agentic coding models."* In GitHub's changelog they're listed as **MAI Code 2** and **MAI Code 2 Flash**:

- **MAI Code 2** is a general-purpose coding model for harder work: deep debugging, multi-file implementation, refactoring and repository-wide reasoning. Microsoft says it is *"at the frontier of cost-performance for everyday enterprise coding tasks."*
- **MAI Code 2 Flash** is a lighter, cheaper model for code explanations, targeted edits, routine fixes and fast iteration.

**Where you can use them:** both are generally available in GitHub Copilot, in the model picker and as part of Copilot Fusion. GitHub lists them in VS Code, Visual Studio, Copilot CLI, the Copilot cloud agent, the Copilot app, github.com, GitHub Mobile, JetBrains IDEs, Xcode and Eclipse.

**Which plans:** MAI Code 2 is on Copilot Pro, Pro+, Max, Business and Enterprise. MAI Code 2 Flash is also on Copilot Free and Student. Both are billed under usage-based billing. On Business and Enterprise, admins control access through the model policy in Copilot settings; new models are enabled automatically unless an admin has turned off the global default.

On Microsoft Foundry, the picture is less settled. The keynote said the models are also available in Foundry, while Microsoft's Book of News says Code 2 Flash is in **private preview** there. If you're planning around Foundry, check availability in your own subscription.

GitHub also added MAI Code 2 to **Copilot Fusion Standard**, the everyday tier of its model router.

## Other models: Decision 1.1 and Cyber 2 Flash

- **Microsoft-Decision-1.1** is generally available. It isn't a chat model; it's built for *"structured decisions such as routing, classification, prioritization, verification and workflow control,"* choosing among actions you allow and returning a confidence score, so your app can defer when it's unsure. The GA release adds image input. It's available in **Microsoft Foundry, OpenRouter and Vercel**, and Microsoft says more than **4,000 customers** have used it. If you have hard-coded routing rules in an agent, this is the kind of model meant to replace them.
- **Cyber 2 Flash** is described as Microsoft's *"most capable security model yet,"* a flash-sized model that Microsoft is integrating with its Perception security system.

On the infrastructure side, **Azure Cobalt 200 VMs**, built on Microsoft's own Arm processor, are generally available. Microsoft says they deliver *"up to 50% better CPU performance than Cobalt 100"* and are planned for 24 Azure regions by year-end. Microsoft also says its Maia 300 chip *"will deliver 40 percent more tokens per watt compared with leading GPU-based systems."*

## GitHub Copilot on your own PC

**GitHub Copilot Fusion Hybrid Intelligence** *(preview)* lets Copilot route coding work to **local models on developer PCs**, such as MAI Code 1.1 Flash, instead of always using the cloud. The Windows team says it's available in the GitHub Copilot app, CLI and VS Code, on PCs powered by NVIDIA RTX Spark and now AMD Ryzen AI Max Series and Ryzen AI Max 400 Series processors.

GitHub's changelog explains how to switch it on. It's an opt-in **experimental** feature:

- **VS Code:** enable `chat.copilot.localModel.enabled`.
- **Copilot CLI:** turn on experimental mode, then open `/model` and follow the setup prompts.
- **Copilot app:** configure the **Windows ML** provider under **Settings > Model providers**, enable **Local model auto routing** under **Settings > Experiments**, and start a new session.

Once the model is ready, pick **Standard** in Copilot Fusion to let it choose between local and cloud models, or select the local model directly. The managed download is Windows-only, but the CLI's local routing also works on macOS and Linux with a model you serve yourself through an OpenAI-compatible server.

The caveat matters for anyone hoping to keep code off the network: *"Local inference doesn't make your session offline. Copilot Fusion still makes routing decisions in the cloud, and local models may have different safety protections from Copilot-provided cloud models."* Local models can save tokens, but they don't by themselves satisfy a strict "nothing leaves the machine" rule.

## Keeping coding agents in a box

Coding agents run commands and edit files, so Windows is adding guard rails. They build on **Microsoft Execution Containers (MXC)**, generally available on Windows 11 since October, which give each agent a contained environment with rules for which files and networks it can reach, enforced by Windows at runtime. Microsoft says OpenAI has turned MXC on by default in Codex and that more than 20 agent and app builders, including Anthropic, Box, Perplexity and Replit, are building on it.

New at Ignite:

- **Process container improvements** *(preview)* give each agent *"a protected workspace with clear limits on what it can talk to, which networks it can reach and how it proves its identity."* The Book of News adds COM and IPC governance and per-agent network policies.
- **Learning and permissive modes** *(GA)* let IT watch how an agent normally works with system services before enforcing restrictions, so policies don't break legitimate work.
- **Local micro VMs** *(experimental)* give higher-risk workloads a hardware-backed virtualized boundary.
- **Windows administrator protection** *(GA)* lets local admins run as standard users by default. When a task needs admin rights, Windows Hello verifies you and the rights apply to that task only.
- The **Windows endpoint security platform** *(GA)* lets security vendors move protections out of the kernel into user mode, and **Windows baseline protection** is in preview for Windows Insiders. Microsoft says app developers can use baseline protection to check that devices running their apps meet their security requirements.

Microsoft's advice for 2027 is to *"Set MXC policies with Intune to control what your agents can access."* If you use agents at work, expect your IT team to start doing exactly that.

## Windows Server 2028 and Windows 365

- **Windows Server 2028** is in **public preview**, with Trusted Launch virtual machines, post-quantum cryptography and a hardened OS baseline. Microsoft is extending Microsoft Foundry to it for running AI next to your data. You can test it through the Windows Insider Program for Windows Server.
- **Windows 365 for Agents** gives agents their own managed Cloud PCs, where they see the screen, click and type, so they can use apps that have no API. It's available as a computer-use tool in Copilot Studio and is coming to Microsoft Foundry in preview early next year.
- Microsoft says **Direct Stream** improves connection reliability on challenging networks by *"nearly 300%"* compared with Windows 365 at launch, and that Windows Autopatch customers deploy updates *"over 40% faster"* than with on-premises management.

## What this means for you

- **Copilot users:** MAI Code 2 Flash is on the Free plan, so you can compare it with your current model at no extra cost. Fusion Standard now includes MAI Code 2 as well.
- **Privacy-sensitive teams:** local model routing reduces cloud inference but doesn't make sessions offline. Read the caveat before you promise anything to your security team.
- **Building agents or developer tools:** containment is becoming a default on Windows. Test how your tool behaves inside a process container with restricted files and networks.
- **Windows Server shops:** the 2028 preview is the time to check post-quantum and Trusted Launch changes against your workloads.

For the GitHub side of this story, see our [GitHub Universe 2026 recap](/blog/github-universe-2026-copilot-app), and for the editor features that arrived the same week, our [VS Code 1.146 and 1.147 roundup](/blog/vs-code-1-147-november-2026).

## Sources

- [Ignite 2026: Building the frontier ecosystem](https://blogs.microsoft.com/blog/2026/11/17/ignite-2026-building-the-frontier-ecosystem/) (Official Microsoft Blog)
- [Microsoft Ignite 2026: Building Windows for the next era of work](https://blogs.windows.com/windowsexperience/2026/11/17/microsoft-ignite-2026-building-windows-for-the-next-era-of-work/) (Windows Experience Blog)
- [Microsoft Ignite 2026 Book of News](https://news.microsoft.com/events/ignite/2026/book-of-news/) (Microsoft)
- [MAI Code 2 and MAI Code 2 Flash in GitHub Copilot](https://github.blog/changelog/2026-11-17-mai-code-2-and-mai-code-2-flash-in-github-copilot/) (GitHub Changelog)
- [GitHub Copilot Fusion now supports selection of local models](https://github.blog/changelog/2026-10-28-github-copilot-fusion-now-supports-selection-of-local-models/) (GitHub Changelog)
- [GitHub Copilot Fusion updates: more availability, benchmarks, and models](https://github.blog/changelog/2026-11-17-github-copilot-fusion-updates-more-availability-benchmarks-and-models/) (GitHub Changelog)
