---
title: TypeScript 7.1 is out: up to 2.2x faster checks, a new compiler API and content mappers
description: TypeScript 7.1 is now stable. Faster type checking and half the memory on some projects, a new compiler API, content mappers for Vue and Svelte files, ES2026 support and the two behaviour changes to know.
date: 2026-12-23
category: Tech News
keywords: TypeScript 7.1, TypeScript 7.1 release, TypeScript 7.1 stable, content mappers, TypeScript compiler API, source phase imports, es2026 target, TypeScript performance, TypeScript Go compiler
---

**TypeScript 7.1 is now stable.** Microsoft released it on December 17, 2026. It's the first feature update since TypeScript 7.0 moved the compiler to Go, and it makes type checking faster again, cuts memory use and opens the compiler to plugins.

We covered the release candidate in [TypeScript 7.1 RC](/blog/typescript-7-1-rc). Here's what's in the final release.

## Install it

```bash
npm install -D typescript
```

On npm, `latest` now points to 7.1.

## Faster and lighter

Microsoft's benchmarks compare 7.0 and 7.1 on real projects, with four checker threads and `--noEmit`:

| Project | 7.0 | 7.1 | Speed-up | Memory saved |
|---|---|---|---|---|
| mui-docs | 19.1 s | 8.77 s | 2.2x | 49% |
| sentry | 17.5 s | 12.8 s | 1.4x | 28% |
| t3code-server | 23 s | 16.9 s | 1.4x | 29% |
| vscode | 19.4 s | 14.9 s | 1.3x | 27% |
| bluesky | 3.97 s | 3.3 s | 1.2x | 28% |

The memory savings matter as much as the speed: big monorepos that ran out of memory in CI may now fit.

## Content mappers: types for Vue, Svelte, Astro and MDX

Files like `.vue`, `.svelte`, `.astro` and `.mdx` mix TypeScript with other syntax. Until now, each framework needed its own wrapper around the compiler. **Content mappers** are an official plugin point that turns those files into something TypeScript can check.

You register them in `tsconfig.json` under `"contentMappers"`. Because a mapper is outside code that runs during your build, `tsc` only runs them with the `--runExternalCode` flag. In VS Code you can turn them off with the `js/ts.contentMappers.enabled` setting.

## A new compiler API

Tools such as linters and bundlers talk to the compiler through its API. 7.1 splits it into clear entry points, `typescript/sync`, `typescript/async`, `typescript/fs`, `typescript/ast` and an experimental `typescript/wasm`, and adds snapshots and virtual file systems. Microsoft says the API docs are still out for review, so tool authors should expect some change.

## New language and library features

- **`--target es2026` and `--lib es2026`** are stable, with types for `Math.sumPrecise()`, `Iterator.concat()`, `Array.fromAsync()`, `Map.prototype.getOrInsert()` and base64/hex methods on `Uint8Array`.
- **Source phase imports:** `import source mod from "./lib.wasm"` gives you a `WebAssembly.Module` without running it.
- **Import attributes in ambient declarations**, for example `declare module "*.css" with { type: "css" }`.
- **Newer proposals in `--lib esnext`**, such as `Promise.allKeyed` and `Iterator.zip`.
- **`--disableDynamicImportExtensionRewriting`** turns off extension rewriting for dynamic `import()` calls with non-literal paths.
- **Experimental WebAssembly build** (`@typescript/typescript-wasip1-wasm`), so the Go-based compiler can run in browsers and VS Code for the web.

## Two changes that may break your build

1. **DOM types were regenerated.** Code that relies on exact browser types may see new errors.
2. **Stricter checks on distributive conditional types.** Inside a conditional type's branch, the distributed `T` no longer counts as matching its original constraint. If you see *"Type 'B' does not satisfy the constraint 'A'"*, remove the constraint or add a conditional check.

## What's next

The team is working on **TypeScript 7.2**, focused on build speed and memory. No date yet.

To set up a project with the new version, see our guide to [TypeScript with ESLint and Prettier](/blog/typescript-eslint-prettier).

## Sources

- [Announcing TypeScript 7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7.1/) (Microsoft)
- [typescript on npm](https://www.npmjs.com/package/typescript) (npm)
- [Microsoft's TypeScript 7.1 Cuts Type-Checking Time in Half and Adds Framework Plugins](https://alphasignal.ai/news/microsoft-s-typescript-7-1-cuts-type-checking-time-in-half-and-adds-framework) (AlphaSignal)
