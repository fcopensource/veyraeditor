---
title: How to undo (almost) anything in Git
description: Unstage, discard, amend, reset, revert, and recover lost commits with reflog. The right Git command for each mistake, and how to check it worked.
date: 2026-12-12
category: Guides
readingTime: 10
keywords: git undo last commit, git reset soft vs hard, git revert pushed commit, git reflog recover, recover deleted branch git, undo git merge, undo git rebase, remove file from git commit, git restore file from commit, git unstage file
---

Git almost never throws work away. Once something has been committed, or even just staged, Git keeps a copy for weeks, and the commands below can bring it back. The hard part is picking the right command, because several of them look alike and one of them (`reset --hard`) really can delete uncommitted work.

Find your mistake in the table, then read that section for the details. Run `git status` before and after every step.

## Which command do I need?

| What happened | Command | Safe after pushing? |
| --- | --- | --- |
| Staged a file by mistake | `git restore --staged <file>` | Yes (nothing is shared) |
| Want to throw away uncommitted edits to a file | `git restore <file>` | Yes, but the edits are gone |
| Typo in the last commit message, or forgot a file | `git commit --amend` | No, rewrites history |
| Undo the last commit, keep the changes staged | `git reset --soft HEAD~1` | No |
| Undo the last commit, keep the changes unstaged | `git reset HEAD~1` | No |
| Undo the last commit and delete its changes | `git reset --hard HEAD~1` | No |
| Undo a commit that is already pushed | `git revert <sha>` | Yes |
| Deleted a branch, or lost a commit after a reset | `git reflog`, then `git branch <name> <sha>` | Yes |
| A merge or rebase went wrong and isn't pushed | `git reset --hard ORIG_HEAD` | No |
| Committed a file that should be ignored | `git rm --cached <file>` | Yes, for the future |
| Need one file as it was in an old commit | `git restore --source=<sha> <file>` | Yes |

"Safe after pushing" is the important column. Anything that rewrites history (amend, reset, rebase) changes commit IDs. If other people already have the old commits, rewriting them causes diverged branches and confused teammates. For shared branches, prefer `git revert`.

## Before you undo: take a snapshot

If you're not sure what a command will do, protect yourself first. These two lines cost nothing:

```bash
git stash push --include-untracked -m "before undo"   # saves uncommitted work
git branch backup-before-undo                          # bookmarks the current commit
```

If it goes wrong, `git stash pop` and `git reset --hard backup-before-undo` put you back.

## Unstage a file

You ran `git add .` and picked up a file you didn't mean to:

```bash
git restore --staged config/local.json
```

The file keeps your edits; it's just no longer staged. On Git older than 2.23, which doesn't have `git restore`, the equivalent is:

```bash
git reset HEAD config/local.json
```

To unstage everything, run `git restore --staged .`.

## Discard changes you haven't committed

To throw away edits to a tracked file and go back to the last committed version:

```bash
git restore src/app.js
```

The older spelling is `git checkout -- src/app.js`. Either way, **this cannot be undone by Git**. The edits were never committed, so Git never stored them. (Your editor's local history may still have them; see [recovering deleted code in VS Code](/blog/recover-deleted-code-vs-code).)

New files that Git has never tracked aren't affected by `restore`. To delete those, use `git clean`, and always do a dry run first:

```bash
git clean -n     # lists what would be deleted
git clean -fd    # deletes untracked files and directories
```

`git clean` leaves ignored files like `.env` alone unless you add `-x`.

## Fix the last commit with --amend

Forgot a file, or misspelled the message? If the commit isn't pushed, amend it:

```bash
git add forgotten-file.js
git commit --amend --no-edit       # keep the same message
git commit --amend -m "Better message"   # or replace the message
```

Amend doesn't edit the commit. It creates a new commit with a new ID and moves the branch to it. That's why amending a pushed commit means you then need a force push. If you must, use the safer form:

```bash
git push --force-with-lease
```

`--force-with-lease` refuses to overwrite the remote branch if someone else pushed to it since you last fetched, so you can't silently delete a teammate's work.

## Undo the last commit: soft, mixed and hard reset

`git reset` moves the current branch to another commit. `HEAD~1` means "the parent of the current commit". The three modes differ only in what happens to the changes that were in the commits you're removing:

| Mode | Branch moves back | Changes end up | Use it when |
| --- | --- | --- | --- |
| `--soft` | Yes | Staged | You want to recommit differently, or squash |
| `--mixed` (default) | Yes | In your files, unstaged | You want to re-pick what goes in the commit |
| `--hard` | Yes | Deleted | You want the commit gone completely |

An example. You committed to `main` but meant to start a branch:

```bash
git reset --soft HEAD~1      # undo the commit, keep everything staged
git switch -c feature/login  # create the branch you wanted
git commit -m "Add login form"
```

### The danger in --hard

`git reset --hard` also overwrites your working directory. Committed work is recoverable through reflog (below), but **uncommitted changes in tracked files are lost**. Check `git status` first. If anything is modified that you care about, stash or commit it before the reset.

After a reset, verify with:

```bash
git log --oneline -5
git status
```

The commit you removed should be gone from the log, and `status` should match the mode you chose.

## Undo a commit that's already pushed: git revert

Once a commit is on a shared branch, don't remove it. Add a new commit that does the opposite:

```bash
git log --oneline -5
# 9d2f1c4 Update pricing table
# 41ab7e0 Switch payments to new API
# ...
git revert 41ab7e0
```

Git opens your editor with a message like `Revert "Switch payments to new API"`. Save it, then push normally. History now shows both the change and its reversal, and nobody has to force anything.

Useful variations:

```bash
git revert --no-edit 41ab7e0       # accept the default message
git revert --no-commit a1b2c3d d4e5f6a   # revert several, commit once
git commit -m "Revert the payments migration"
```

If later commits touched the same lines, the revert can conflict. Resolve it like a merge conflict, `git add` the files, and run `git revert --continue`. To give up, run `git revert --abort`.

## Recover a deleted branch or lost commit with reflog

This is the section that saves people. Every time HEAD moves (commit, reset, checkout, rebase, merge), Git writes a line to the **reflog**. Commits you "lost" are still in the repository; the reflog tells you their IDs.

```bash
git reflog
```

```text
3f9e2a1 (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1
8c41d07 HEAD@{1}: commit: Add payment webhook
3f9e2a1 (HEAD -> main) HEAD@{2}: commit: Add checkout page
```

Here, `8c41d07` is the commit that the reset removed. Bring it back by pointing a branch at it:

```bash
git branch recovered-webhook 8c41d07   # safest: a new branch
# or, to move the current branch back to it:
git reset --hard 8c41d07
```

### Deleted branch

When you delete a branch, Git even tells you the commit:

```text
$ git branch -D feature/search
Deleted branch feature/search (was 7e3b9a2).
```

Recreate it with `git branch feature/search 7e3b9a2`. If that terminal output is gone, search the reflog for the last time you were on the branch:

```bash
git reflog | grep "feature/search"
```

### Things to know about reflog

- The reflog is **local**. It lives in your `.git` folder and isn't pushed or cloned. A fresh clone has an empty one.
- Entries expire. By default, unreachable entries are kept for 30 days and reachable ones for 90.
- It only records commits. Changes that were never committed or stashed are not in it.
- For a dropped stash, which isn't in the reflog, `git fsck --unreachable | grep commit` lists orphaned commits; inspect candidates with `git show <sha>`.

## Undo a bad merge or rebase

### While it's still in progress

If you're in the middle of resolving conflicts and want out:

```bash
git merge --abort
git rebase --abort
git cherry-pick --abort
```

Each puts you back exactly where you were before you started.

### After it finished, not pushed

Merge, rebase and reset save the previous position of HEAD in `ORIG_HEAD`, so the quickest undo is:

```bash
git reset --hard ORIG_HEAD
```

Run this immediately after the merge or rebase. Any later command that moves HEAD (another reset, pull or rebase) overwrites `ORIG_HEAD`. If you've done other things since, use the branch's own reflog instead:

```bash
git reflog show feature/login
# a91c3e0 feature/login@{0}: rebase (finish): refs/heads/feature/login onto 5d0e2f1
# 62b7d14 feature/login@{1}: commit: Validate email field
git reset --hard feature/login@{1}
```

`feature/login@{1}` means "where this branch pointed one move ago", which for a rebase is the tip before the rebase started. Check `git log --oneline feature/login@{1}` before resetting to be sure.

### After a merge was pushed

Revert the merge commit. Git needs to know which parent is the "main line" to keep, which is almost always the first:

```bash
git revert -m 1 <merge-sha>
```

There's a trap here. Reverting a merge undoes its changes, but Git still considers the branch merged. If you later fix the branch and merge it again, only the new commits come in. The fix is to revert the revert first (`git revert <revert-sha>`), then merge the new work.

## Remove a file committed by accident

To stop tracking a file but keep it on your disk:

```bash
git rm --cached .env
echo ".env" >> .gitignore
git add .gitignore
git commit -m "Stop tracking .env"
```

`--cached` is the key flag. Without it, `git rm` also deletes your local copy. For a folder, add `-r`: `git rm -r --cached node_modules`.

This removes the file from future commits only. It's still in every past commit, and anyone with the repository can read it with `git show <old-sha>:.env`.

### If the file contained a secret

**Rotate the secret first.** Revoke the API key, change the password, issue a new token. Do this before anything else, because:

- If the commit was pushed to a public repository, assume it's already been copied. Automated scanners watch public pushes.
- Forks, clones, CI caches and pull request pages can keep the old commit even after you rewrite history.

Once the secret is useless, you can clean the history so it isn't lying around. The modern tool is `git filter-repo` (a separate install, `pip install git-filter-repo`):

```bash
git clone https://github.com/you/project.git project-clean
cd project-clean
git filter-repo --invert-paths --path .env
git remote add origin https://github.com/you/project.git
git push --force --all
```

Two details trip people up. `git filter-repo` refuses to run on a repository that isn't a fresh clone (you can override with `--force`, but the fresh clone is the safer habit), and it deliberately removes the `origin` remote afterwards so you don't push by accident. That's why the remote is added back before pushing.

This rewrites every commit, so every collaborator has to re-clone or hard-reset onto the new history. On GitHub, also contact support if the commit is cached in pull requests. The full walkthrough, including how to keep `.env.example` in sync, is in [keeping .env files out of Git](/blog/keep-env-files-out-of-git).

## Restore a single file from an old commit

Maybe one file is broken and you want the version from last week, without touching anything else. Find a commit where it was good:

```bash
git log --oneline -- src/utils/format.js
```

Then restore just that file:

```bash
git restore --source=4c8a1f2 -- src/utils/format.js
```

The file in your working directory now matches that commit; nothing else changes and no commit is made. Review it with `git diff`, then commit as usual. The older equivalent, `git checkout 4c8a1f2 -- src/utils/format.js`, also stages the file.

To just look at an old version without changing anything:

```bash
git show 4c8a1f2:src/utils/format.js
```

### A file you deleted

If the file no longer exists, find the commit that deleted it:

```bash
git log --diff-filter=D --oneline -- src/utils/format.js
# b72e019 Remove unused helpers
```

The file doesn't exist in `b72e019` itself, so restore it from that commit's parent, written with a trailing `^`:

```bash
git restore --source=b72e019^ -- src/utils/format.js
```

## Quick reference

- [ ] Run `git status` before and after every undo.
- [ ] Not sure? `git stash push -u` and `git branch backup-before-undo` first.
- [ ] Unstage: `git restore --staged <file>`.
- [ ] Discard edits: `git restore <file>` (permanent for uncommitted work).
- [ ] Fix last commit: `git commit --amend`, then `git push --force-with-lease` if it was pushed.
- [ ] Undo commits locally: `git reset --soft | --mixed | --hard HEAD~N`.
- [ ] Undo pushed commits: `git revert <sha>`, or `git revert -m 1 <merge-sha>` for a merge.
- [ ] Lost something: `git reflog`, then `git branch rescue <sha>`.
- [ ] Bad merge or rebase: `--abort` while running, `git reset --hard ORIG_HEAD` right after.
- [ ] Leaked secret: rotate it first, then `git rm --cached` and clean history.
- [ ] One old file: `git restore --source=<sha> -- <path>`.
