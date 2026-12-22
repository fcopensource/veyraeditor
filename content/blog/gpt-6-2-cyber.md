---
title: GPT-6.2 Cyber: OpenAI's security model can patch programs without source code
description: OpenAI's GPT-6.2 Cyber finds vulnerabilities, writes exploits and patches compiled binaries. Who can use it, what the benchmarks say and what it means for developers who maintain software.
date: 2026-12-23
category: Security
keywords: GPT-6.2 Cyber, OpenAI cyber model, Daybreak Red, AI vulnerability finding, AI binary patching, ExploitBench, AI security model, OpenAI Daybreak, GPT-6.2 Cyber Bedrock
---

**GPT-6.2 Cyber is a new OpenAI model for security work: it finds flaws, writes exploits to prove them and writes patches.** It was released on December 21, 2026. What makes it stand out is that it can work on compiled programs, with no access to the source code.

You can't sign up and use it. It is only for vetted security teams.

## What it is

OpenAI describes GPT-6.2 Cyber as a version of its GPT-6.2 Astra model, specialised for authorised security work. OpenAI calls it its best model for three jobs:

1. **Finding exploits** in software.
2. **Writing patches** that fix the underlying flaw.
3. **Red-teaming those patches** before they ship, to check the fix actually holds.

Working on binaries matters because a lot of real software arrives without source: old internal tools, vendor libraries, firmware and closed-source apps. Until now, patching those has needed rare reverse-engineering skills.

## Who can use it

Access is limited to approved members of **Daybreak Red**, OpenAI's trusted-access programme for offensive security work. Daybreak Red API access requires IP allowlisting by default.

It is also offered on Amazon Bedrock, but AWS documentation indicates that Bedrock access needs US government approval.

## The benchmarks

The headline number is on ExploitBench Plus, where launch coverage reports a score of about 83% (82.7% in some reports).

OpenAI also says that, on its own authorised offensive-testing tasks, GPT-6.2 Cyber completed 100% of tasks at maximum reasoning effort. The general-purpose GPT-6.3 Astra completed none, because the general model is trained to refuse that kind of work.

These are OpenAI's own results. No independent group has published tests yet.

## The safeguards

According to the system card, the model keeps the safeguards OpenAI introduced with GPT-6 Cyber. It adds protections against:

- Account takeover, so a stolen login can't be used to run the model.
- "Adversarial distillation", where someone tries to copy the model's skills by training a smaller model on its answers.
- High-risk cyber activity outside the approved scope.

## What it means for developers

Most developers will never touch this model directly. It still matters to you, for one reason: **the time between a bug being found and being exploited keeps shrinking.**

OpenAI says it has heard from open-source maintainers that the real problem is now fixing bugs as fast as they are reported. Models like this one make finding bugs cheaper for defenders and, eventually, for attackers too.

What to do about it:

- **Patch faster.** Turn on Dependabot or Renovate and actually merge the updates. Our post on the [Node.js December security releases](/blog/nodejs-december-2026-security-releases) is a recent example.
- **Watch exploited-bug lists.** The [NemesIIS ASP.NET flaw](/blog/nemesiis-cve-2026-142748-aspnet-iis) was exploited within hours of disclosure.
- **Don't count on "nobody has our source".** Closed-source code is now within reach of automated analysis.

## Sources

- [Introducing GPT-6.2 Cyber and cyber-critical models in Daybreak](https://openai.com/index/introducing-gpt-6-2-cyber/) (OpenAI)
- [GPT-6.2 Cyber System Card](https://deploymentsafety.openai.com/gpt-6-2-cyber) (OpenAI)
- [OpenAI's New GPT-6.2 Cyber Finds and Patches Flaws Without Source Code](https://www.securityweek.com/openais-new-gpt-6-2-cyber-finds-and-patches-flaws-without-source-code/) (SecurityWeek)
- [OpenAI's GPT-6.2 Cyber can now patch software without access to source code](https://thenewstack.io/gpt62-cyber-binary-scanning/) (The New Stack)
