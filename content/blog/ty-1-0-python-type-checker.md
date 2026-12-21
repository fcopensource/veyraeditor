---
title: ty 1.0 is stable: how to add Astral's fast type checker to a Python project
description: Astral's ty type checker is now stable and already at 1.5. Learn what it does, how it compares with mypy, and how to add it to an existing project step by step.
date: 2026-12-21
category: Tech News
keywords: ty 1.0, Astral ty, ty vs mypy, Python type checker, ty check, migrate from mypy to ty, ty baseline, ty VS Code extension, fast Python type checker
---

**ty, the Python type checker from Astral, is now stable.** Version 1.0 came out on December 1, 2026, and Astral says it is ready for production use. Updates have been quick since then: version 1.5.0 arrived on December 17.

Astral also makes uv and Ruff. Like them, ty is built around speed. If mypy slows down your editor or your CI, it's worth an hour of your time.

## What a type checker does

Python lets you add type hints, but it doesn't check them when your code runs. A type checker reads your code and finds mistakes before you run it:

```python
def total(prices: list[float]) -> float:
    return sum(prices)

total("12.50")  # a type checker flags this line
```

ty does this from the command line. It also works as a language server, so errors show up in your editor as you type.

## How fast is it?

Astral's documentation says ty is 10 to 100 times faster than mypy and Pyright. In the 1.0 post, it also says ty was the fastest checker on 16 of 18 real projects in a full check from scratch, on an M3 Max.

These are Astral's own numbers, so measure it on your code:

```bash
time uvx ty check
time mypy .
```

Run each command twice. The first ty run includes the download, and mypy keeps a cache that makes later runs faster.

## How accurate is it?

Speed is no use if the answers are wrong. The Python typing community has a shared set of conformance tests. Astral reports these results:

| | Wrongly flagged | Missed errors |
|---|---|---|
| ty 1.0 | 14 | 13 |
| ty Beta | 224 | 405 |
| mypy | 190 | 109 |

Astral itself calls this an imperfect measure. Passing the tests doesn't mean ty and mypy will agree on your project.

Version 1.0 also has built-in support for Pydantic, Django, pytest and attrs, so many projects need less setup.

## Add ty to an existing project

### 1. Try it without installing

With [uv](https://docs.astral.sh/uv/) on your machine, run this in your project folder:

```bash
uvx ty check
```

It checks all the Python files in the project. If your dependencies are in a virtual environment, activate it first so ty can find them. Our guide to [Python virtual environments](/blog/python-virtual-environments) covers the basics.

### 2. Install it

```bash
uv tool install ty@latest
```

For VS Code, there is an official ty extension.

### 3. Fix the easy problems

```bash
ty check --fix
```

This edits your files. Commit your work first, then review the changes.

### 4. Set the old errors aside

A large project may show hundreds of errors on day one. You don't have to fix them all. Save them as a baseline:

```bash
ty check --baseline ty-baseline.json --update-baseline
```

This writes the current errors to `ty-baseline.json`. From then on, compare against that file, and ty reports only new errors:

```bash
ty check --baseline ty-baseline.json
```

We tried this with ty 1.5.0 and it worked as described. The tool's help text still marks baselines as a preview feature, so the details may change. If you prefer comments in the code, `ty check --add-ignore` adds those instead.

### 5. Add it to CI, with a fixed version

This step matters more than it looks. ty's version policy says that **minor releases may report new type errors**. An update from 1.4 to 1.5 could turn a green build red without any change to your code. So pin the exact version:

```bash
uvx ty@1.5.0 check
```

Then update on purpose, when you have time to look at new errors.

## Changes since 1.0

Two recent releases need attention if you started with 1.0:

- **1.3.0:** Django support now uses `django-stubs`. Replace `django-types` with `django-stubs` 6.1.3 or later.
- **1.4.0:** The uv integration needs uv 0.13.2 or newer. The rule `unused-awaitable` is now called `unused-coroutine`. The old name still works, with a warning.

## Should you switch from mypy?

- **New project:** yes, ty is a sensible default now.
- **Existing project with slow checks:** run both side by side for a couple of weeks, then compare what each one finds.
- **Project that depends on mypy plugins:** check first that ty supports the libraries behind them. If it doesn't, stay with mypy for now.
- **Everything works and checks are quick:** there's no rush.

Whichever you choose, the habit matters more than the tool. A checker that runs on every commit will catch more than a better one that nobody runs.

## Sources

- [ty 1.0: an extremely fast Python type checker and language server](https://astral.sh/blog/ty-1.0) (Astral)
- [ty documentation](https://docs.astral.sh/ty/) (Astral)
- [ty versioning policy](https://docs.astral.sh/ty/reference/versioning/) (Astral)
- [ty releases](https://github.com/astral-sh/ty/releases) (Astral, on GitHub)
