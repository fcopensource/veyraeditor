---
title: "Google's study of 1,300 AI coding runs: green tests, wrong code"
description: A Google Cloud study found that code written by AI coding agents often passed its own tests and still failed hidden checks. What went wrong, what fixed it, and what it means for how you review AI-written code.
date: 2026-12-25
category: Tech News
keywords: AI coding agents bugs, Google study AI coding agents, AI generated code tests, mutation testing AI code, AI code review, coding agent hidden defects, AI written tests
---

**Passing tests don't prove AI-written code is right.** That's the headline finding of a new Google Cloud study of more than 1,300 coding-agent runs, [summarised here by welcome.ai](https://welcome.ai/content/ai-coding-agents-need-ci-gates-to-catch-hidden-defects). When the same agent writes the code and the tests, a green test run mostly shows that the code agrees with itself.

## What the study found

The researchers gave agents programming tasks, let them write code and tests, then scored the result against a hidden answer key the agents never saw.

- **In the first trial, 27 of 37 builds that passed their own tests failed the hidden checks.** The agents' tests covered what the agent had in mind, not what the task actually asked for.
- **Adding a reviewer agent wasn't enough.** An enforced design check fixed all 149 requirements it flagged, but requirements it *didn't* flag failed slightly more often with the check than without it (6.8% against 5.1%). A reviewer that says "looks good" can make people check less.
- **A combined setup did work.** With mutation testing, specification gates and structured notes kept on disk, the system passed all 255 hidden checks and caught all 12 faults the researchers planted.

The authors are careful about limits: the tasks were self-contained Python repositories, and the gain from mutation testing still needs to be repeated on larger benchmarks such as SWE-bench.

## The three things that helped

**Mutation testing.** A tool makes small deliberate changes to your code (flip a `<` to `<=`, delete a line) and reruns the tests. If the tests still pass, they weren't really checking that code. It's the quickest way to find tests that only look busy.

**Specification gates.** The requirements are written down before any code, and every requirement has to map to a test that checks it. The agent can't quietly drop the awkward ones.

**Memory on disk.** Long tasks drift. Keeping decisions and requirements in files the agent rereads, instead of only in its context, kept later steps consistent with earlier ones.

## What it means for you

If you use Claude Code, Codex, Copilot or any other agent:

1. **Write or read the tests yourself** for anything important. Ask the agent to write tests *from the requirements* before it writes the code.
2. **Read the diff, not the summary.** "All tests pass" from an agent is a claim, not evidence.
3. **Try mutation testing** on code you care about: [Stryker](https://stryker-mutator.io/) for JavaScript and TypeScript, [mutmut](https://github.com/boxed/mutmut) for Python, [PIT](https://pitest.org/) for Java.
4. **Keep CI as the referee.** Run linting, type checks and the full suite on every pull request, whoever wrote it.

We go through a practical routine in [How to test code an AI wrote](/blog/how-to-test-ai-written-code).

In [Veyra Studio](/download), the Claude Code panel shows every edit as a diff before it happens, so reviewing is part of the flow rather than an extra step.
