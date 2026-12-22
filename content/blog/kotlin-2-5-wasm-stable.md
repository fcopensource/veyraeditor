---
title: Kotlin 2.5.0 makes Kotlin/Wasm stable: what's new and how to upgrade
description: Kotlin 2.5.0 makes Kotlin/Wasm production-ready, adds Java 28 support, moves Swift export to Beta and stabilises name-based destructuring. The changes that matter and the one breaking change to fix.
date: 2026-12-23
category: Tech News
keywords: Kotlin 2.5.0, Kotlin Wasm stable, Kotlin/Wasm, Kotlin 2.5 release, Java 28 Kotlin, Swift export Beta, name-based destructuring Kotlin, wasmJs target, Kotlin Multiplatform 2026
---

**Kotlin 2.5.0 is out, and its big news is that Kotlin/Wasm is now stable and ready for production.** JetBrains released it on December 2, 2026. It also adds Java 28 support, moves Swift export to Beta and makes name-based destructuring stable.

## Kotlin/Wasm is stable

Kotlin/Wasm compiles Kotlin to WebAssembly, so it runs in the browser at close to native speed, or outside the browser through WASI. It is also what powers Compose Multiplatform on the web.

"Stable" means:

- You no longer need the experimental opt-in for production browser and WASI apps.
- Stable builds produce **smaller binaries** that load faster than the Beta builds.
- JetBrains commits to compatibility for the stable parts.

Some parts are **not** covered by the stable promise yet: JavaScript interop, the WebAssembly Component Model and the `@WasmImport` / `@WasmExport` annotations. If your app leans on those, expect changes.

## The breaking change: `wasm()` is gone

The old `wasm()` Gradle target has been removed. Use `wasmJs()` instead:

```kotlin
// build.gradle.kts
kotlin {
    // wasm { browser() }      // removed in 2.5.0
    wasmJs {
        browser()
    }
}
```

If you target WASI, use `wasmWasi()`.

## Language changes

- **Name-based destructuring is stable.** Destructuring can now match properties by name instead of position, so reordering a data class's fields no longer silently breaks your code.
- **An unused return value checker.** The compiler can warn when you ignore a result you probably meant to use, like calling `list.sorted()` and throwing the sorted list away.
- **Better compile-time constants.**
- **`TAU`** (2π) joins `PI` in `kotlin.math`.

## Platforms and tools

- **Kotlin/JVM:** Java 28 support.
- **Kotlin/Native:** Swift export moves to **Beta** with a new DSL. It lets iOS developers call Kotlin code with Swift-friendly APIs instead of going through Objective-C.
- **Kotlin/JS:** a new `es2020` target.
- **Gradle:** the Kotlin Gradle plugin now uses the Build Tools API by default for JS, Wasm and metadata targets.
- **Libraries:** an experimental new publication format packs non-JVM and Android artifacts into a single `.kar` archive.

## How to upgrade

1. Change the Kotlin version in your build:

   ```kotlin
   plugins {
       kotlin("multiplatform") version "2.5.0"
   }
   ```

2. Replace any `wasm()` target with `wasmJs()` or `wasmWasi()`.
3. Build and read the new warnings, especially from the unused return value checker. They often point at real bugs.
4. Update Compose Multiplatform and other Kotlin libraries to versions built for 2.5.

Kotlin 2.4 keeps receiving security support until December 2027, so you don't have to rush, but the smaller Wasm binaries alone make the upgrade worthwhile for web targets.

## Sources

- [What's new in Kotlin 2.5.0](https://kotlinlang.org/docs/whatsnew25.html) (JetBrains)
- [Kotlin 2.5.0 Ships With Stable Kotlin/Wasm and Java 28 Support](https://machineherald.io/article/2026-12/09-kotlin-250-ships-with-stable-kotlinwasm-and-java-28-support/) (The Machine Herald)
- [Kotlin 2.5.0 Released](https://daily.dev/posts/kotlin-2-5-0-released-g3ovqdact) (daily.dev)
- [Dev Weekly Nov 30-Dec 6, 2026](https://singhajit.com/dev-weekly/2026/nov-30-dec-6/post-quantum-laravel-rust-kotlin-25-ebs-ergo/) (Ajit Singh)
- [Kotlin](https://endoflife.date/kotlin) (endoflife.date)
