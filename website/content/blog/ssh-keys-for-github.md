---
title: Set up SSH keys for GitHub on Windows, macOS and Linux
description: Generate an ed25519 key, load it into the ssh-agent on any OS, use several GitHub accounts, sign commits with SSH, and fix "Permission denied (publickey)".
date: 2026-12-12
category: Guides
readingTime: 10
keywords: ssh key github, ssh-keygen ed25519, ssh-agent windows, permission denied publickey, github multiple accounts ssh, ssh config host alias, sign commits ssh key, ssh.github.com 443, switch https to ssh git
---

With an SSH key, `git push` to GitHub never asks for a password or a personal access token. You set it up once per machine, and it keeps working until you delete the key.

This guide covers the setup on Windows, macOS and Linux, then the parts that usually go wrong: several accounts, commit signing, and the common errors.

## How the pieces fit together

Three things are involved, and most problems come from mixing them up:

- **The key pair.** A private key (`~/.ssh/id_ed25519`) that never leaves your machine, and a public key (`~/.ssh/id_ed25519.pub`) that you give to GitHub.
- **The ssh-agent.** A background process that holds your unlocked private key in memory, so you type the passphrase once per session instead of on every push.
- **`~/.ssh/config`.** A plain text file that tells `ssh` which key to use for which host, and on which port.

On `git push`, Git runs `ssh`, which reads the config, gets a key from the agent or the key file, and offers it to GitHub. GitHub checks which account owns that public key.

## Check for an existing key

Before you create a new key, see whether you already have one:

```bash
ls -al ~/.ssh
```

In PowerShell, use `ls ~/.ssh`. If you find a pair like `id_ed25519` and `id_ed25519.pub` and know its passphrase, skip to adding it to GitHub.

## Generate an ed25519 key

The command is the same on all three systems (on Windows, use PowerShell; OpenSSH ships with Windows 10 and 11):

```bash
ssh-keygen -t ed25519 -C "you@example.com"
```

- `-t ed25519` picks the Ed25519 algorithm. The keys are short, fast, and supported everywhere that matters.
- `-C` is just a comment stored in the public key, so you can recognise it later. Your email or something like `laptop-2026` both work.

Press Enter to accept the default file location. Then you're asked for a passphrase.

### Should you set a passphrase?

Yes. Without one, anyone who copies your `id_ed25519` file (a stolen laptop, a backup synced to the wrong place, malware reading your home folder) can push to every repository you can. With a passphrase, the file alone is useless.

The agent is what makes a passphrase painless: you unlock the key once, and the agent answers every later request. If you already have a key without a passphrase, add one without regenerating:

```bash
ssh-keygen -p -f ~/.ssh/id_ed25519
```

## Load the key into the ssh-agent

This is the step that differs most between operating systems.

### Windows

Windows includes an OpenSSH agent as a service, but it's disabled by default. Open PowerShell **as Administrator** once and enable it:

```powershell
Get-Service ssh-agent | Set-Service -StartupType Automatic
Start-Service ssh-agent
```

Then, in a normal PowerShell window, add your key:

```powershell
ssh-add $env:USERPROFILE\.ssh\id_ed25519
```

The Windows agent stores the key securely and reloads it after a reboot, so you only do this once.

There's one gotcha. **Git for Windows ships its own `ssh.exe`**, and that one doesn't talk to the Windows agent service. If `ssh -T git@github.com` works in PowerShell but `git push` keeps asking for your passphrase, tell Git to use the Windows OpenSSH client:

```powershell
git config --global core.sshCommand "C:/Windows/System32/OpenSSH/ssh.exe"
```

### macOS

macOS runs an agent for you and can store the passphrase in your Keychain. Add the key with:

```bash
ssh-add --apple-use-keychain ~/.ssh/id_ed25519
```

(On macOS 11 and earlier the flag was `-K`.) To have the key loaded automatically after a restart, create or edit `~/.ssh/config`:

```
Host github.com
  AddKeysToAgent yes
  UseKeychain yes
  IdentityFile ~/.ssh/id_ed25519
```

`UseKeychain yes` lets `ssh` read the passphrase from the Keychain, and `AddKeysToAgent yes` puts the key in the agent the first time it's used. Without the config file, the key can silently disappear from the agent after a reboot.

### Linux

Most desktop environments (GNOME, KDE) already start an agent when you log in. Check with:

```bash
ssh-add -l
```

If you see `The agent has no identities.`, the agent is running and you just need `ssh-add ~/.ssh/id_ed25519`. If you see `Could not open a connection to your authentication agent.`, start one in the current shell:

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

On a server or in WSL, an agent started this way only lives as long as that shell. Adding `AddKeysToAgent yes` to `~/.ssh/config` means the key is added on first use whenever an agent is available, which saves a manual `ssh-add`.

## Add the public key to GitHub

Copy the **public** key, the file ending in `.pub`:

| OS | Command |
|---|---|
| Windows | `Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub \| Set-Clipboard` |
| macOS | `pbcopy < ~/.ssh/id_ed25519.pub` |
| Linux | `cat ~/.ssh/id_ed25519.pub` and copy the line |

It's a single line that starts with `ssh-ed25519`. If what you copied starts with `-----BEGIN OPENSSH PRIVATE KEY-----`, stop: that's the private key, and it must never be pasted anywhere.

On GitHub, go to **Settings → SSH and GPG keys → New SSH key**, choose **Authentication Key**, give it a title that names the machine, and paste.

If you use the GitHub CLI, one command does the same:

```bash
gh ssh-key add ~/.ssh/id_ed25519.pub --title "work laptop"
```

## Test the connection

```bash
ssh -T git@github.com
```

The first time, `ssh` asks you to confirm GitHub's host key:

```
The authenticity of host 'github.com (140.82.121.4)' can't be established.
ED25519 key fingerprint is SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU.
Are you sure you want to continue connecting (yes/no/[fingerprint])?
```

Compare the fingerprint with the one GitHub publishes in its docs ("GitHub's SSH key fingerprints") before typing `yes`. This is what protects you from a man-in-the-middle; `ssh` stores the key in `~/.ssh/known_hosts` and checks it on every later connection.

Success looks like this:

```
Hi your-username! You've successfully authenticated, but GitHub does not provide shell access.
```

The username in that message tells you **which account** the key belongs to. When you juggle several accounts, that line is the quickest way to see which one you're talking to.

## Switch an existing repo from HTTPS to SSH

A repository cloned over HTTPS keeps using HTTPS until you change its remote. Check what it uses:

```bash
git remote -v
```

```
origin  https://github.com/your-username/project.git (fetch)
origin  https://github.com/your-username/project.git (push)
```

Change it to the SSH form:

```bash
git remote set-url origin git@github.com:your-username/project.git
```

Run `git fetch` to confirm. If you want every GitHub URL to use SSH automatically, including ones in scripts and submodules, Git can rewrite them for you:

```bash
git config --global url."git@github.com:".insteadOf "https://github.com/"
```

## Multiple GitHub accounts on one machine

GitHub identifies you by the key, and one public key can only be attached to one account. If you try to add the same key to a second account, GitHub refuses with "Key is already in use". So a personal and a work account need two keys:

```bash
ssh-keygen -t ed25519 -C "work laptop" -f ~/.ssh/id_ed25519_work
```

Add `id_ed25519_work.pub` to the work account. Then give each key its own host alias in `~/.ssh/config`:

```
Host github.com
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes

Host github-work
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519_work
  IdentitiesOnly yes
```

`github-work` isn't a real hostname; `ssh` translates it to `github.com` and picks the work key. `IdentitiesOnly yes` matters: without it, `ssh` may offer whatever keys are in the agent first, GitHub accepts the personal key, and you end up authenticated as the wrong account. That shows up as `ERROR: Repository not found.` on a repo you know exists.

Test each alias:

```bash
ssh -T git@github.com
ssh -T git@github-work
```

Each should greet a different username. Then use the alias in remote URLs for work repos:

```bash
git clone git@github-work:your-company/api.git
```

### Commit with the right email, too

The SSH key decides who **pushes**. The name and email on each **commit** come from Git's config, which is a separate thing. To use your work email automatically for everything under a folder, add this to `~/.gitconfig`:

```ini
[includeIf "gitdir:~/work/"]
  path = ~/.gitconfig-work
```

and put the work identity in `~/.gitconfig-work`:

```ini
[user]
  email = you@company.com
```

The trailing slash in `gitdir:~/work/` is required for it to match every repository inside that folder.

## Sign commits with your SSH key

Since Git 2.34 you can sign commits with an SSH key instead of GPG, and GitHub shows them as **Verified**. It takes four settings:

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
git config --global tag.gpgsign true
```

Then add the same public key to GitHub a second time, this time choosing **Signing Key** as the key type. An authentication key and a signing key are separate entries even when the key is the same; if you skip this step, your commits show as **Unverified**.

The email in `user.email` must also be a verified email on your GitHub account.

To check signatures locally, Git needs a list of keys it trusts:

```bash
echo "you@example.com namespaces=\"git\" $(cat ~/.ssh/id_ed25519.pub)" >> ~/.ssh/allowed_signers
git config --global gpg.ssh.allowedSignersFile ~/.ssh/allowed_signers
git log --show-signature -1
```

A working setup prints `Good "git" signature for you@example.com with ED25519 key SHA256:...`.

## Fixing the common errors

### Permission denied (publickey)

```
git@github.com: Permission denied (publickey).
fatal: Could not read from remote repository.

Please make sure you have the correct access rights
and the repository exists.
```

GitHub didn't accept any key `ssh` offered. Run the test in verbose mode to see what actually happened:

```bash
ssh -vT git@github.com
```

Look for these lines:

- `Offering public key: /home/you/.ssh/id_ed25519` followed by `Server accepts key` means the key reached GitHub and was accepted. If Git still fails, the problem is the remote URL or repository access, not the key.
- If **no** `Offering public key` line appears, `ssh` found no key. Check that the file exists, that `ssh-add -l` lists it, or add an `IdentityFile` line to your config.
- If the key is offered but rejected, that public key isn't on your GitHub account. Compare fingerprints: `ssh-keygen -lf ~/.ssh/id_ed25519.pub` against the list in **Settings → SSH and GPG keys**.

On macOS and Linux, `ssh` also refuses to use a private key that other users can read:

```
Permissions 0644 for '/home/you/.ssh/id_ed25519' are too open.
```

Fix the permissions:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_ed25519
```

One more cause that looks identical: using `sudo git push`. Under `sudo`, `ssh` looks in root's home folder, not yours, and finds no key.

### Host key verification failed

```
Host key verification failed.
fatal: Could not read from remote repository.
```

`ssh` couldn't confirm it's talking to the real GitHub. Two common reasons:

1. **There's no entry in `known_hosts` and nobody could answer the prompt**, which is typical in CI, Docker builds and other non-interactive scripts. Add GitHub's keys first, then verify their fingerprints against GitHub's published list:

   ```bash
   ssh-keyscan github.com >> ~/.ssh/known_hosts
   ssh-keygen -lf ~/.ssh/known_hosts
   ```

2. **The stored key no longer matches**, and you see `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!`. GitHub replaced its RSA host key in March 2023, so old `known_hosts` files still trip on this. Remove the old entry and connect again, checking the fingerprint:

   ```bash
   ssh-keygen -R github.com
   ssh -T git@github.com
   ```

Don't fix either case with `StrictHostKeyChecking no`. That turns off the one check that tells you the server is genuine.

### Port 22 is blocked

On some office, hotel and university networks, outgoing SSH on port 22 is blocked:

```
ssh: connect to host github.com port 22: Connection timed out
```

GitHub also accepts SSH on port 443 at a different hostname. Test it:

```bash
ssh -T -p 443 git@ssh.github.com
```

If that greets you by name, make it permanent in `~/.ssh/config`:

```
Host github.com
  HostName ssh.github.com
  Port 443
  User git
```

Your remote URLs stay exactly the same (`git@github.com:...`); `ssh` quietly routes them through port 443. The first connection asks you to confirm the host key for `[ssh.github.com]:443`, which is the same key as `github.com`.

## Keep the private key private

Your private key is a credential, like an API token. Don't commit `~/.ssh` to a dotfiles repo, don't paste it into chats, and don't copy it between machines when a new key takes ten seconds. The same habits apply to project secrets; see [keeping .env files out of Git](/blog/keep-env-files-out-of-git). If a key leaks, delete it from **Settings → SSH and GPG keys** first, then make a new one.

## Quick reference

| Task | Command |
|---|---|
| Create a key | `ssh-keygen -t ed25519 -C "you@example.com"` |
| Add/change passphrase | `ssh-keygen -p -f ~/.ssh/id_ed25519` |
| Load into agent | `ssh-add ~/.ssh/id_ed25519` (macOS: add `--apple-use-keychain`) |
| List loaded keys | `ssh-add -l` |
| Test GitHub | `ssh -T git@github.com` |
| Debug | `ssh -vT git@github.com` |
| HTTPS to SSH | `git remote set-url origin git@github.com:user/repo.git` |
| Show a key's fingerprint | `ssh-keygen -lf ~/.ssh/id_ed25519.pub` |
| Reset GitHub host key | `ssh-keygen -R github.com` |
| Port 22 blocked | `HostName ssh.github.com` + `Port 443` in `~/.ssh/config` |
| Sign commits | `gpg.format ssh`, `user.signingkey`, `commit.gpgsign true` |

Checklist for a new machine: generate a key with a passphrase, enable the agent, add the public key to GitHub as an authentication key (and as a signing key if you sign), confirm the fingerprint on first connect, and check that `ssh -T` greets the right username.
