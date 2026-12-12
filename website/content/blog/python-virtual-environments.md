---
title: Python virtual environments explained: venv, pip and uv
description: Why global pip installs break, how venv and activation really work on every OS, reproducible installs with uv, and fixes for the most common errors.
date: 2026-12-12
category: Guides
readingTime: 10
keywords: python virtual environment, python venv, activate venv windows, running scripts is disabled on this system, uv python, uv sync, requirements.txt vs pyproject.toml, externally-managed-environment, ModuleNotFoundError after pip install
---

Every Python project should have its own virtual environment. It's a small habit that prevents a whole class of "works on my machine" problems, and once you understand what a venv actually is, most of the confusing errors around `pip` stop being confusing.

## Why global installs break

When you run `pip install` without a virtual environment, packages go into one shared `site-packages` folder for that Python installation. Every project on your machine then sees the same versions.

That works until two projects disagree. Project A needs `django<5`, project B needs `django>=5`. Installing for one silently breaks the other. Worse, on Linux and macOS the system Python is used by the operating system's own tools, and upgrading a package they depend on can break them.

A virtual environment fixes this by giving each project its own `site-packages`, with its own versions, while reusing the Python interpreter you already have.

## What a venv is on disk

Create one in your project folder:

```bash
python -m venv .venv
```

You get a folder like this (on Windows, `Scripts` and `Lib` instead of `bin` and `lib`):

```
.venv/
  pyvenv.cfg
  bin/
    python  -> the base interpreter
    pip
    activate
  lib/python3.12/site-packages/
```

`pyvenv.cfg` records which interpreter the venv was made from (the `home =` line). When Python starts from `.venv/bin/python`, it finds that file and uses `.venv/lib/.../site-packages` instead of the global one. That's the entire trick: **which `python` executable you run decides which packages you get.**

You can see it for yourself:

```bash
.venv/bin/python -c "import sys; print(sys.prefix, sys.base_prefix)"
```

Inside a venv, `sys.prefix` points at `.venv` and `sys.base_prefix` at the original installation. Outside one, they're equal.

Name the folder `.venv`. Editors and tools like uv look for that name automatically, and it's easy to ignore in Git. Add it to `.gitignore` alongside your other local-only files (the same file where you [keep .env files out of Git](/blog/keep-env-files-out-of-git)):

```gitignore
.venv/
```

Never commit a venv or copy it between machines or folders. The scripts inside contain absolute paths, so a moved venv breaks in odd ways. Delete it and recreate it instead; that's what the requirements file is for.

## Creating and activating on each OS

### Windows

Use the `py` launcher, which comes with the python.org installer and lets you pick a version:

```powershell
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
```

In PowerShell, the first activation often fails with:

```
.venv\Scripts\Activate.ps1 : File C:\code\app\.venv\Scripts\Activate.ps1 cannot be loaded because running scripts is disabled on this system.
```

PowerShell's default execution policy blocks all scripts. Allow locally created scripts for your user only (no admin needed):

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

In Command Prompt, run `.venv\Scripts\activate.bat` instead; it isn't affected by the policy. In Git Bash, use `source .venv/Scripts/activate`.

### macOS and Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
```

On Debian and Ubuntu, `venv` is a separate package. If you see:

```
The virtual environment was not created successfully because ensurepip is not
available.
```

install it with `sudo apt install python3-venv` (or the version-specific package the message suggests, like `python3.12-venv`), delete the half-made `.venv`, and try again.

## What activation actually does

Activation is less magic than it looks. The `activate` script:

1. Puts `.venv/bin` (or `.venv\Scripts`) at the **front of your PATH**, so `python` and `pip` now find the venv's copies first.
2. Sets the `VIRTUAL_ENV` environment variable.
3. Adds `(.venv)` to your prompt.
4. Defines a `deactivate` command that undoes all of it.

That's it. It only affects the current terminal session, and it's optional. These two are equivalent:

```bash
source .venv/bin/activate && python app.py
.venv/bin/python app.py
```

Calling the venv's interpreter directly is the most reliable choice in scripts, cron jobs, systemd units and CI, where there's no interactive shell to activate.

To check which Python you're really using, ask the shell:

```bash
which python         # macOS/Linux
Get-Command python   # PowerShell
```

### Always use python -m pip

`pip` is just a script that installs into whichever Python it was installed with. If your PATH is confused, `pip` and `python` can belong to two different installations. `python -m pip install requests` removes the doubt: it installs into exactly the interpreter that `python` resolves to.

## requirements.txt vs pyproject.toml

Both files list dependencies, but they answer different questions.

| | `requirements.txt` | `pyproject.toml` |
|---|---|---|
| Format | One requirement per line | TOML, standardised (PEP 621) |
| Usually holds | Exact pinned versions of everything | Your direct dependencies, with ranges |
| Answers | "What exactly is installed?" | "What does this project need?" |
| Installed with | `pip install -r requirements.txt` | `pip install .` or `pip install -e .` |

A minimal `pyproject.toml` for an application looks like this:

```toml
[project]
name = "invoice-service"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
    "fastapi>=0.110",
    "httpx>=0.27",
]
```

The healthy pattern is to keep both ideas: a short list of what you directly depend on, and a **lock** of the exact versions that were tested together.

### Pinning and reproducible installs

`pip freeze > requirements.txt` gives you a lock of sorts: every installed package with an exact version, including indirect ones. Its weaknesses are that it also captures anything you installed by hand while experimenting, and it doesn't separate your direct dependencies from the rest, so upgrading later is guesswork.

A more deliberate approach with plain pip:

- Keep direct dependencies in `requirements.in` (or `pyproject.toml`).
- Generate the pinned `requirements.txt` from it with a resolver such as `pip-compile` from pip-tools, or `uv pip compile`.
- Install the pinned file everywhere else.

For stronger guarantees, `uv pip compile --generate-hashes` adds a hash for every package, and `pip install --require-hashes -r requirements.txt` refuses anything that doesn't match. That protects you from a tampered or swapped package file, not just a wrong version.

To verify a reproducible install, create a fresh venv, install from the lock, and run your tests. If that passes on a clean machine or in CI, your lock is complete.

## Using uv

[uv](https://docs.astral.sh/uv/) is a package and project manager for Python written in Rust. It replaces `pip`, `venv`, `pip-tools` and `pipx` with one tool, and it's much faster, which matters when you recreate environments often. Install it:

```bash
# macOS and Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
```

```powershell
# Windows
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

uv can be used in two ways.

### As a faster pip

If your project already uses `requirements.txt`, keep it and swap the commands:

```bash
uv venv                                   # creates .venv
uv pip install -r requirements.txt        # installs into .venv
uv pip compile requirements.in -o requirements.txt
uv pip sync requirements.txt              # makes .venv match exactly
```

`uv pip install` finds the `.venv` in the current or a parent folder without activation. If there's no venv, it stops with an error instead of quietly installing into the system Python, which is the safe default. `uv pip sync` also **removes** packages that aren't in the file, which `pip install -r` never does.

### As a project manager

For new projects, let uv manage `pyproject.toml` and a lockfile:

```bash
uv init invoice-service
cd invoice-service
uv add fastapi httpx          # adds to pyproject.toml, updates uv.lock, installs
uv add --dev pytest           # development-only dependency
uv run python main.py         # runs inside the project's environment
uv run pytest
```

`uv.lock` records exact versions for every platform. Commit it. On another machine or in CI:

```bash
uv sync --locked
```

`uv sync` creates `.venv` if needed and makes it match the lock exactly. `--locked` makes it fail if `uv.lock` is out of date with `pyproject.toml`, which is what you want in CI: a mismatch means someone changed dependencies without updating the lock.

`uv run` checks that the environment is in sync before running your command, so you rarely need to activate anything. uv can also install Python itself (`uv python install 3.12`), which avoids most PATH problems on machines with no Python or the wrong one.

For command-line tools you want available everywhere, like `ruff` or `httpie`, use `uv tool install ruff` rather than installing them into a project or the system Python.

## Selecting the interpreter in your editor

Your editor runs its own language server, linter and debugger, and it has to know which Python to use. If it uses the global one, you'll see "Import could not be resolved" squiggles even though the code runs fine in your terminal.

- **VS Code and its forks:** run **Python: Select Interpreter** from the command palette and pick the one inside `.venv`. It usually detects a `.venv` folder in the workspace on its own.
- **PyCharm:** **Settings → Project → Python Interpreter → Add Interpreter → Existing**, pointing at the venv.
- **Anything else:** point it at the full path, `.venv/bin/python` or `.venv\Scripts\python.exe`.

The integrated terminal is separate from that setting. Check the prompt shows `(.venv)` or run `which python` before you install anything.

## Fixing common problems

### error: externally-managed-environment

On recent Debian, Ubuntu, Fedora and Homebrew Python, a global `pip install` fails with:

```
error: externally-managed-environment

× This environment is externally managed
╰─> To install Python packages system-wide, try apt install
    python3-xyz, where xyz is the package you are trying to
    install.
```

This is deliberate (PEP 668). The system's package manager owns that Python, and pip installing into it can break OS tools. The fix is to do what this whole article recommends:

- For a project: create a venv and install there.
- For a command-line tool: `pipx install <tool>` or `uv tool install <tool>`.

There's a `--break-system-packages` flag. The name is an accurate description of what it can do; don't use it on a machine you care about.

### The wrong python on PATH

Symptoms: `python --version` shows an unexpected version, or on Windows you get:

```
Python was not found; run without arguments to install from the Microsoft Store, or disable this shortcut from Settings > Apps > Advanced app settings > App execution aliases.
```

That message comes from a Windows stub, not from Python. Either install Python, or turn off the `python.exe` and `python3.exe` aliases in the settings page it names. Then use `py -0p` to list every Python the launcher knows about, with paths.

On macOS and Linux, `python` may not exist at all, or may point at something old; use `python3`, or better, just create the venv and use its `python`, which is always the right one.

### ModuleNotFoundError right after pip install

```
ModuleNotFoundError: No module named 'requests'
```

You installed the package, and Python still can't find it. Almost always, `pip` installed into a different interpreter than the one running your code. Compare them:

```bash
python -m pip --version
python -c "import sys; print(sys.executable)"
```

The first prints the `site-packages` path pip uses; the second prints the interpreter running your code. If they don't point into the same environment, reinstall with `python -m pip install ...` using the same `python` that runs your app, and check your editor's interpreter setting.

The other common cause is that the install name and the import name differ:

| pip install | import |
|---|---|
| `pillow` | `PIL` |
| `beautifulsoup4` | `bs4` |
| `opencv-python` | `cv2` |
| `scikit-learn` | `sklearn` |
| `python-dotenv` | `dotenv` |
| `pyyaml` | `yaml` |

In Jupyter, the notebook kernel is a third interpreter. Running `%pip install requests` in a cell installs into the kernel's environment, which is usually what you meant.

## Quick reference

| Task | venv + pip | uv |
|---|---|---|
| Create env | `python -m venv .venv` | `uv venv` |
| Activate (macOS/Linux) | `source .venv/bin/activate` | not needed with `uv run` |
| Activate (PowerShell) | `.venv\Scripts\Activate.ps1` | not needed with `uv run` |
| Install a package | `python -m pip install requests` | `uv add requests` |
| Install from lock | `pip install -r requirements.txt` | `uv sync --locked` |
| Pin versions | `pip freeze > requirements.txt` | `uv lock` (automatic with `uv add`) |
| Run a command | `python app.py` (activated) | `uv run python app.py` |
| Global CLI tool | `pipx install ruff` | `uv tool install ruff` |

Checklist for every project: one `.venv` per project, `.venv/` in `.gitignore`, dependencies declared in a file and locked to exact versions, the editor pointed at the venv's interpreter, and a clean reinstall tested in CI.
