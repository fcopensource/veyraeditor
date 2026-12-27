---
title: Rust 1.101.0 adds build.profile and stable #[optimize] function attributes
description: Rust 1.101.0 lets Cargo set a default build profile and stabilizes per-function optimization hints, along with trim-paths and git fetch changes.
date: 2026-12-27
category: Tech News
readingTime: 4
keywords: Rust 1.101.0, Cargo build.profile, Rust optimize attribute, Cargo trim-paths, Rust release notes, Cargo git fetch, Rust stable update
---

The Rust release team published Rust 1.101.0 on December 24, 2026. The headline changes are a Cargo setting that picks the default build profile and stable function-level attributes that tell the compiler whether to favor size, speed, or fewer optimizations. Both affect how teams configure builds, so they are worth checking even if you do not write much Rust yourself.

## Choosing a default Cargo profile

Cargo now reads a `build.profile` key. It sets the profile that most build commands use when you do not name one. The release post also adds `install.profile`, which applies the same idea to `cargo install`. You can find both in the [Cargo configuration reference](https://doc.rust-lang.org/stable/cargo/reference/config.html#buildprofile).

The team says it is looking at making the `dev` profile faster to compile, for example by emitting less debuginfo by default. If your debugging workflow depends on the current debuginfo level, you can pin the profile in your local config so a future change to `dev` does not affect you. The release post gives this example for `.cargo/config.toml`:

```toml
[build]
profile = "debug"
```

Put this in the project or in your home Cargo config, depending on whether the setting should apply to one repository or to all of your work.

## Per-function optimization attributes are stable

Rust 1.101.0 stabilizes `#[optimize]`, which comes in three forms: `size`, `speed`, and `none`. You place it on a single function, and the compiler treats that function differently from the rest of the crate. According to the [release notes](https://doc.rust-lang.org/stable/releases.html#version-11010-2026-12-24), the attribute also applies to closures defined inside the annotated function.

```rust
#[optimize(size)]
fn rarely_called_setup() {
    // Optimized for code size, even in a speed-optimized crate.
}

#[optimize(none)]
fn parser_under_debug() {
    // Fewer optimizations, which makes stepping through it easier.
}
```

Three limits from the release post matter here. The attributes only have an effect in optimized builds, so they do nothing when `-C opt-level=0` is set. They are hints, not guarantees. The post notes that a function marked for speed can sometimes end up smaller than the same function marked for size. Measure the result before you rely on it.

## Other changes that affect builds

**Trimmed paths.** Cargo now supports the `trim-paths` profile setting from RFC 3127. Build outputs can otherwise contain absolute paths that reveal a username or home directory and make reproducible builds harder. To opt in for release builds, add this to `Cargo.toml`:

```toml
[profile.release]
trim-paths = "object"
```

The team says it may make `"object"` the default for some built-in profiles later. If a debugger, profiler, crash reporter, or coverage tool handles trimmed paths poorly, the blog asks users to report it in the linked Cargo issue.

**Git fetches use the git CLI.** When Cargo fetches git dependencies, it now calls the `git` command if it is installed and falls back to its built-in git support otherwise. Because the system git reads your normal configuration, SSH settings and credential helpers are respected in more cases. Cargo plans to require the `git` CLI in a future release. If the new default breaks your setup, you can switch back with `net.git-fetch-with-cli=false` while you report the problem.

**Standard library additions.** The release stabilizes APIs including `String::into_chars`, `Vec::try_remove`, `<[T]>::split_once` and `rsplit_once`, and `sync::SyncView`. `SyncView` lets a value with interior mutability be shared across threads without atomics or mutexes when the compiler can prove only one thread accesses it at a time. Several `len` and `is_empty` methods on collections are now usable in const contexts.

## Availability

If you already use rustup, run `rustup update stable` to get 1.101.0. The blog also suggests testing on the beta or nightly channels and reporting bugs on the Rust issue tracker. The full list of changes to the compiler, Cargo, and Clippy is in the linked changelogs.

## What it means for developers

For most teams, `build.profile` is the change to look at first. It lets you set a consistent profile in a shared config file rather than repeating flags in CI scripts and editor tasks. If you depend on full debugger support, set it to `"debug"` now so that future changes to `dev` do not surprise you.

The `#[optimize]` attributes are most useful in performance-sensitive code that has a few hot functions and many cold ones. Marking cold code for size can reduce binary size without changing the whole crate's settings. Keep in mind that the attributes are hints and only apply to optimized builds. Benchmark the affected functions before and after you add them, and do not add them across a codebase without evidence.

Teams that ship reproducible or privacy-sensitive binaries should test `trim-paths` with their debugging and crash-reporting tools. Teams with private git dependencies, or CI runners with custom SSH setups, should run a build on 1.101.0 and check that dependency fetches still work. If they do not, the `net.git-fetch-with-cli` setting gives a temporary way back.

## Sources

- [Announcing Rust 1.101.0](https://blog.rust-lang.org/2026/12/24/Rust-1.101.0/) (Rust Blog)
- [Version 1.101.0 (2026-12-24) release notes](https://doc.rust-lang.org/stable/releases.html#version-11010-2026-12-24) (Rust Release Notes)
