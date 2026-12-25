---
title: "How to test code an AI wrote"
description: AI coding agents write tests that agree with their own code. A practical routine to check AI-written code properly - tests from the requirements, reading the diff, mutation testing, and CI as the referee.
date: 2026-12-25
category: Guides
readingTime: 6
keywords: test AI generated code, review AI code, AI written tests, mutation testing, Claude Code tests, Copilot tests, AI coding agent best practices, code review checklist AI
---

AI coding agents are fast, and they're good at making tests pass. The trouble is that when one agent writes the code *and* the tests, the tests tend to check what the agent did, not what you asked for. A [Google study of 1,300 agent runs](/blog/google-study-ai-coding-agents-hidden-bugs) found most "passing" builds in one trial still failed hidden checks.

Here's a routine that catches those problems without slowing you down much.

## 1. Write the requirements down first

Before the agent writes any code, write what "done" means as a short list:

```text
- Discount is 10% for orders over $100, applied before tax
- Orders of exactly $100 get no discount
- Negative or zero totals throw an error
- The discount never makes the total negative
```

This list is the real test. Edge cases like "exactly $100" are where agents (and people) slip.

## 2. Tests before code, from that list

Ask the agent to write the tests **from your list** before it touches the implementation, and read them. You're checking one thing: does each requirement have a test that would fail if it were broken?

Then ask for the implementation, and tell the agent it may not change the tests to make them pass. If it wants to, it has to say why.

## 3. Read the diff, not the summary

"Done, all tests pass" is a claim. Look at what actually changed:

- **Did it change the tests?** Weakened assertions and deleted tests are the classic way to turn red into green.
- **Did it catch and swallow errors?** An empty `catch` or a `try`/`except: pass` hides failures.
- **Did it hard-code the answer?** Code that returns exactly what the test expects, only for the test's inputs.
- **Did it touch files you didn't expect?** Config, lock files, CI settings, editor settings.

An editor that shows each change as a diff before it's applied, like the Claude Code panel in [Veyra Studio](/download), makes this part of the flow.

## 4. Break the code on purpose

The fastest way to find tests that check nothing: change the code slightly and see whether a test fails.

- Change `>` to `>=`
- Delete a line that sets a value
- Return early

If the tests still pass, they're not covering that line. Tools do this automatically and report which changes "survived":

| Language | Tool |
|---|---|
| JavaScript, TypeScript | [Stryker](https://stryker-mutator.io/) |
| Python | [mutmut](https://github.com/boxed/mutmut) |
| Java | [PIT](https://pitest.org/) |

You don't need to run it on everything: use it on the code that matters most.

## 5. Let CI be the referee

Whoever wrote the code, every pull request runs the same checks: type checking, linting, the whole test suite, and a security scan for dependencies. Don't let anyone, human or agent, merge with red checks.

## 6. Watch for security slips

AI agents repeat common mistakes from the code they learned from. Check especially for:

- SQL or shell commands built from user input as strings
- Secrets pasted into code or config ([keep secrets out of AI tools](/blog/keeping-secrets-out-of-ai))
- New packages you've never heard of: check that they exist and are the real thing
- Permission checks that were removed "to make it work"

## The routine in one line

**You own the requirements and the tests; the agent owns the typing.** Read every diff, break the code once to check the tests, and let CI decide.
