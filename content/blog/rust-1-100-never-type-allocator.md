---
title: Rust 1.100 stabilizes the never type and the Allocator trait, and 1.100.1 fixes a regression
description: Rust 1.100 makes ! a real type, stabilizes custom allocators for Vec and Box, and adds Cargo dependency cooldowns. 1.100.1 fixes an Iterator bug.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Rust 1.100, Rust 1.100.1, Rust never type stable, Rust Allocator trait stable, Cargo min publish age, cargo unused dependencies lint, Rust parallel frontend, rustup update stable
---

Rust reached three digits with **Rust 1.100.0** on November 12, 2026, and the team followed it with **1.100.1** on November 27 to fix a type inference regression. The release stabilizes two features that have lived on nightly for years: the never type `!` and the `Allocator` trait. It also adds supply-chain features to Cargo, and the never type change brings a small breaking change for code on older editions. A few days later, the compiler team also turned on the parallel frontend by default on nightly.

## How to update

```bash
rustup update stable
```

If you installed 1.100.0 before November 27, run it again to pick up 1.100.1.

## The never type is stable

`!`, the type of expressions that never produce a value (such as `panic!()`, `loop {}` or `return`), can now be named anywhere a type is allowed. The release post's example is a function that takes `Result<T, !>`, a result that cannot be an error, and unwraps it without any error branch. `std::convert::Infallible` becomes an alias for `!`, so existing code that uses `Infallible` keeps working and now interoperates directly with `!`.

**The breaking part is the fallback change.** When the compiler can't decide what type a diverging expression should have, it used to fall back to `()` on editions 2015, 2018 and 2021. In 1.100, those editions fall back to `!`, which matches what edition 2024 already does. The Rust team says this "should largely be unnoticeable." The cases that do change involve things like ignoring the result of a function that returns a generic type parameter, and the compiler may now report more code as unreachable. Future-compatibility warnings have been firing for this ahead of time, so if your CI has been showing them, now is the time to deal with them.

## Custom allocators on stable

The core `Allocator` trait is stable and works with `Vec` and `Box`, together with methods such as `Vec::new_in` and `Box::new_in`. This lets you put a collection in an arena, a bump allocator or a pool without switching the whole program's global allocator or using nightly. The post says support for more collections and pointer types is still to come, so `HashMap` and friends aren't covered yet.

## Other library additions

- **`core::mem::DropGuard`** runs a closure when it is dropped and derefs to the value it wraps. Calling `dismiss` gives the value back without running the closure. This fits rollback logic: the release post's example truncates a `Vec` back to its original length if parsing fails partway through.
- **`core::mem::conjure_zst`**, an unsafe function for creating zero-sized types.
- Smaller APIs including `bool::toggle`, `Box::map`, `Rc::map` and `Arc::map`, `Box::take`, `Vec::from_fn`, and `trim_prefix`/`trim_suffix` on `str`, slices and `Path`.

## Cargo: unused dependency warnings and cooldowns

**Unused dependencies now warn by default.** The new `cargo::unused_dependencies` lint, configured under `[lints.cargo]` in `Cargo.toml`, flags dependencies you never use. It only reports when every build target that could use a dependency has been built, and it does not check `dev-dependencies`. The release post contrasts it with the older rustc lint `unused_crate_dependencies`, which produces false positives when run under Cargo.

**Dependency cooldowns.** You can now tell Cargo to ignore versions published too recently:

```toml
# .cargo/config.toml
[registry]
global-min-publish-age = "3 days"
```

With this set, resolution skips any version newer than three days. To override it for a single update, set `CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow`. `cargo install` ignores the setting, and versions without a publish-time field are never held back. The Rust team is careful about the limits: cooldowns "reduce the risk from some supply chain attacks but are not a complete defense on their own."

Cargo also now applies build-configuration hashes consistently in the build directory layout. Build scripts or tests that relied on the old paths may need fixing.

## What 1.100.1 fixes

1.100.0 included a change to the unstable `const` version of the `Iterator` trait. Stable code could not use it, but it still caused some types with valid `Iterator` implementations to not be recognized as iterators. The team reverted the change in 1.100.1. The post does not mention any security issue.

## Parallel frontend on nightly

Since `nightly-2026-11-14`, the compiler's frontend (type checking and borrow checking) runs on two threads by default on nightly. Stable is unchanged. In the team's benchmarks, 8 frontend threads made `cargo check` about 44% faster on average for a single crate built from scratch, but a full workspace build of `cargo` improved only about 15%, because crate-level parallelism already keeps cores busy. You can try a higher count with `-Zunstable-options --jobs-frontend=N` on nightly. The team warns that more than about 8 threads rarely helps and can sharply increase memory use. Known issues include nondeterministic diagnostic order and some non-reproducible binaries, which are treated as bugs.

## What it means for developers

**Older-edition crates should run their tests now.** Most code won't notice the never type fallback change, but generic code that discards results is where surprises happen. If you maintain a library on edition 2018 or 2021, run your full test suite on 1.100.1 and fix any new unreachable-code warnings. Moving to edition 2024 settles the question, since it already used this fallback.

**Systems and embedded code gets simpler.** Stable `Allocator` support for `Vec` and `Box` covers a lot of what game engines, parsers and embedded projects used nightly for. Expect crates to start offering allocator-aware APIs, and expect your MSRV to rise if you adopt them.

**Turn on cooldowns in CI.** A short `global-min-publish-age` window is an easy way to avoid pulling a compromised release in the first hours or days after it is published, before anyone has had a chance to notice. It doesn't replace auditing, but it costs almost nothing. Combine it with a committed `Cargo.lock` so changes happen when you decide.

**Expect warnings in large workspaces.** The unused-dependency lint will show up in many projects on the first build. Fixing those warnings removes dead dependencies and shortens builds. If your CI treats warnings as errors, budget time for it before upgrading.

## Sources

- [Announcing Rust 1.100.0](https://blog.rust-lang.org/2026/11/12/Rust-1.100.0/) (Rust Blog)
- [Announcing Rust 1.100.1](https://blog.rust-lang.org/2026/11/27/Rust-1.100.1/) (Rust Blog)
- [Enabling the parallel frontend on nightly](https://blog.rust-lang.org/2026/11/16/enabling-parallel-frontend-on-nightly/) (Rust Blog)
