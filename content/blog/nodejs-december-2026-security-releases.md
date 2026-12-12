---
title: Node.js December 2026 security releases: 17 CVEs fixed in 22.x, 24.x and 26.x
description: Node.js 22.24.0, 24.24.0 and 26.15.0 fix 17 vulnerabilities, four of them high severity, in HTTP/2, TLS, crypto and the Permission Model.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Node.js security release December 2026, Node.js 24.24.0, Node.js 22.24.0, Node.js 26.15.0, CVE-2026-143941, Node.js HTTP/2 vulnerability, Node.js TLS vulnerability, upgrade Node.js LTS
---

The Node.js project shipped security releases for every supported line on Wednesday, December 9, 2026: **v22.24.0**, **v24.24.0** and **v26.15.0**. Together they fix 17 vulnerabilities, four rated high, twelve medium and one low. Most of the bugs sit in HTTP/2, TLS and crypto code that almost every production server touches, so this is an update to schedule this week rather than next quarter.

## What was fixed

The advisory groups the issues by severity. The four high-severity bugs affect all three lines:

- **CVE-2026-143941 (HTTP/2).** A server that streams a file with `respondWithFD()` can crash if the client resets the stream with `RST_STREAM` while a file read is still pending. The `FileHandle` gets garbage collected mid-read, which leads to a use-after-free. The advisory says the attack works over both TLS and cleartext HTTP/2 with default settings, so any HTTP/2 file server is a remote crash target until patched.
- **CVE-2026-143942 (TLS).** When a client renegotiates to switch its client certificate, `authorized` could stay `true` even if the new certificate failed verification. This matters for servers that use `requestCert` with a `ca` and set `rejectUnauthorized` to `false`, then check `socket.authorized` themselves.
- **CVE-2026-143943 (TLS).** An incomplete fix for an earlier CVE. A bracketed IPv6 literal such as `[::1]`, which is what `new URL().hostname` returns, was never recognized as an IP address, so a certificate with a matching DNS name could authenticate an IPv6 endpoint. The advisory notes this mostly matters with private or internal certificate authorities.
- **CVE-2026-143948 (crypto).** A PEM public key carrying `Proc-Type`/`DEK-Info` headers made OpenSSL try to read a pass phrase from stdin or the TTY. That blocks the event loop. In the advisory's words, "a single small request is enough to make the whole process unresponsive" if your service parses keys supplied by users.

The medium-severity fixes are mostly about TLS session resumption, SNI and mTLS, where several bugs could let a resumed session skip checks that a full handshake would enforce. A few stand out:

- **CVE-2026-144283:** an `https` or `http2` server that rejects a client by calling `socket.destroy()` in a `'secureConnection'` listener still ran that client's request handler.
- **CVE-2026-143949** (24.x and 26.x only): a `net.Server` `blockList` was dropped when the listening server was transferred to a Worker, so every connection was accepted.
- **CVE-2026-143946** (26.x only): a race in the Permission Model let `fs.readFile` and `fs.writeFile` reach files outside the `--allow-fs-read` and `--allow-fs-write` grants.
- **CVE-2026-144275:** proxy credentials could leak in the `ERR_PROXY_INVALID_CONFIG` error message, another incomplete earlier fix.

The single low-severity issue, CVE-2026-123873, let `v8.setHeapSnapshotNearHeapLimit()` write heap snapshots outside the paths allowed by `--allow-fs-write`.

## Dependency updates

The releases also update bundled dependencies with public vulnerabilities: **llhttp, OpenSSL, undici and zstd**. On the 24.x line, the release notes for 24.24.0 list OpenSSL 3.5.10, undici 7.30.4, llhttp 9.5.0 and zstd 1.6.0, along with newer simdjson, zlib and corepack builds. If you pin undici separately in your own `package.json`, check that version too, since the fix in Node's bundled copy does not update your direct dependency.

## How to upgrade

Move to the patched release on the line you already run:

| Line | Patched version |
|---|---|
| 26.x | 26.15.0 |
| 24.x ("Krypton") | 24.24.0 |
| 22.x | 22.24.0 |

With a version manager this is a one-liner, for example `nvm install 24.24.0` or `fnm install 24.24.0`, followed by a check with `node --version`. For containers, rebuild on the new official image tag instead of relying on a cached base layer, and confirm the version inside the running container. Distribution packages often lag behind nodejs.org by days, so if you install Node from Ubuntu or Debian archives, verify which version you actually got.

One change is marked semver-minor: the TLS fix for CVE-2026-143947 hardens external session caches by binding sessions to SNI. If you run a custom TLS session cache across several virtual hosts, test resumption after upgrading.

The advisory is also explicit that "End-of-Life versions are always affected when a security release occurs." Only 22.x, 24.x and 26.x get fixes. Anything older needs an upgrade or a commercial support contract.

## What it means for developers

**HTTP/2 servers should go first.** CVE-2026-143941 needs no authentication and works with default settings. If you serve files over `http2` with `respondWithFD()`, a single reset frame can bring the process down. That is the most direct path to an outage in this batch.

**Hand-rolled TLS auth logic deserves a second look.** Several fixes cover a pattern that is common in internal services: accept the connection with `rejectUnauthorized: false`, then decide based on `socket.authorized` or a custom check. The renegotiation bug and the `socket.destroy()` bug both show that this pattern can fail quietly. After patching, it is worth writing a test that connects with a bad client certificate and confirms the handler never runs.

**Don't treat the Permission Model as a sandbox yet.** Two fixes in this release are Permission Model bypasses. The flags are useful for catching mistakes, but they are not a strong boundary for running untrusted code. Use OS-level isolation for that.

**Parsing keys from users is risky.** The PEM bug shows that passing untrusted input to `crypto.createPublicKey()` can block a whole server. If you accept keys from customers, validate the format before parsing and run that work off the main request path.

**Plan for monthly patch work.** At least three of this month's CVEs exist because earlier fixes were incomplete, so follow-up releases are a realistic expectation. Teams that can roll out a new Node patch version in a day, with tests and container rebuilds automated, will handle this far better than teams that treat runtime upgrades as projects. If an upgrade also brings odd memory behavior, our guide to [finding Node.js memory leaks](/blog/nodejs-memory-leaks) covers how to tell a leak from normal heap growth.

## Sources

- [Node.js Security Releases: December 9, 2026](https://nodejs.org/blog/vulnerability/december-2026-security-releases) (Node.js)
- [Node.js v24.24.0 release notes](https://nodejs.org/en/blog/release/v24.24.0) (Node.js)
- [Node.js v22.24.0 release notes](https://nodejs.org/en/blog/release/v22.24.0) (Node.js)
- [Node.js v26.15.0 release notes](https://nodejs.org/en/blog/release/v26.15.0) (Node.js)
- [December 2026 Node.js security roundup](https://www.herodevs.com/blog-posts/december-2026-node-js-security-roundup) (HeroDevs)
