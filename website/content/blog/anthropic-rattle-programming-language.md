---
title: Rattle: Anthropic's new Rust-like language that proves code correct down to machine code
description: Anthropic released Rattle, a research language where each function can carry a proof that it does what it promises, checked all the way to x86 machine code. What it is, why it exists and its limits.
date: 2026-12-23
category: Tech News
keywords: Rattle programming language, Anthropic Rattle, formal verification, Rust-like language, dependently typed language, AnTT proof assistant, verified code, AI written code verification, new programming language 2026
---

**Rattle is a new programming language from Anthropic, published on GitHub on December 17, 2026.** It looks like Rust, but with one big addition: a function can state what it promises to do, and the compiler demands a **proof** that the promise holds. That proof is checked all the way down to the x86 machine code the processor runs.

It's a research preview under the Apache 2.0 license, not a product.

## Why build it?

More and more code is written by AI. Reviewing it line by line doesn't scale, and tests only check the cases someone thought of. A proof is different: it shows the code is correct for **every** input.

Anthropic's idea is that if AI writes the code, it can also write the proof, and a small, trusted checker confirms it. You stop trusting the AI and start trusting the checker.

## What's in the release

The repository, `github.com/anthropics/rattle`, contains:

- **The Rattle language and compiler.**
- **AnTT, a proof assistant**, the part that checks proofs.
- **A formal model of x86 processors**, so proofs can reach machine code.
- **Two Agent Skills for Claude Code**, to help Claude write Rattle code and proofs.

## The demos

- AnTT checks almost all of **Lean's Mathlib**, a large library of formal mathematics, with more than 230,000 theorems.
- A **verified zlib decompressor**, written in Rattle with proofs, decompressed whole files about **1.5 times as fast as libdeflate** in an early benchmark. Proven code doesn't have to be slow.

## What "dependently typed" means here

In most languages a type says *what kind* of value something is: a number, a list. In a dependently typed language a type can say *which* value: "a list sorted in ascending order", or "an index smaller than this array's length". If the code compiles, those facts are proven. A whole class of bugs, such as out-of-bounds reads, can't happen.

## The limits, in Anthropic's own words

Anthropic is unusually blunt:

- It says Rattle **should not be used for deployment or for verifying untrusted or malicious code**.
- It is **not security audited**.
- Anthropic **will not maintain it or accept contributions**.
- The proofs stop at a **model** of the processor and the Linux kernel. Anthropic has tested that model but not proven it.
- It targets one platform: **x86-64 Linux without glibc**.

## The reaction

Developers clearly found it interesting: reports put it at about 24,700 GitHub stars in its first three days. The repository has a single "initial release" commit, as you'd expect from a research drop.

## Should you learn it?

Not for production work. But if you're curious where AI-assisted programming is going, it's worth an afternoon. Formal verification used to be far too slow and expensive for everyday code. Rattle is a bet that AI can make it cheap. For the language that inspired its syntax, Rust, see our post on [Rust 1.100](/blog/rust-1-100-never-type-allocator).

## Sources

- [Anthropic releases Rattle, a language for proving code down to the bytes](https://thenextweb.com/news/anthropic-rattle-programming-language-formal-verification) (The Next Web)
- [Anthropic Releases Rattle, a Rust-Like Language That Proves Code Correct Down to the Machine](https://devops.com/anthropic-releases-rattle-a-rust-like-language-that-proves-code-correct-down-to-the-machine) (DevOps.com)
- [Anthropic releases Rattle, a Rust-like language, for when AI writes most code](https://www.helpnetsecurity.com/2026/12/21/anthropic-rattle-language-available/) (Help Net Security)
