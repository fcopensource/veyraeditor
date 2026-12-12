---
title: TypeScript 7.1 RC: a new compiler API, content mappers and up to 2.2x faster checks
description: TypeScript 7.1 RC brings back a programmatic API for the Go-based compiler, adds content mappers for .vue and .svelte files, and cuts memory use.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: TypeScript 7.1 RC, TypeScript 7.1, TypeScript compiler API, TypeScript content mappers, source phase imports TypeScript, target es2026, TypeScript WebAssembly, tsc 7.1 performance
---

Microsoft released the **TypeScript 7.1 release candidate** on December 4, 2026, and says the stable version should follow "in the next two weeks." This is the first feature release since TypeScript 7.0 moved the compiler to Go in July. The two biggest changes are a new programmatic compiler API, which tool authors have been waiting for since the rewrite, and **content mappers**, a plugin point that lets the compiler understand files like `.vue`, `.svelte` and `.mdx`.

## How to try it

Install the RC as a dev dependency:

```bash
npm install -D typescript@rc
```

The team says 7.1 is now feature-complete and only critical bug fixes will land before the final release, so this is a good time to run your CI against it and report regressions.

## A compiler API for the Go-based compiler

TypeScript 7.0 shipped without a programmatic API. Its announcement said plainly that it "does not ship with an API" and pointed tool authors to a compatibility package, `@typescript/typescript6`, that re-exports the 6.0 API. That left linters, codemods, documentation generators and framework tooling tied to 6.0. TypeScript 7.1 adds a new API split into separate entry points:

- `typescript/sync` and `typescript/async` for compiler, type-checker and program clients
- `typescript/fs` for request-scoped file systems
- `typescript/ast`, `typescript/ast/is` and `typescript/ast/factory` for syntax nodes, type guards and node builders
- `typescript/wasm`, an experimental WebAssembly entry point

`API` and `Program` objects are disposable, so they work with `using` declarations. There is also a **snapshot** model: `api.createSnapshot()` captures projects and programs at a point in time, and `snapshot.update()` derives a new snapshot efficiently. Program IDs stay stable across updates. Virtual file systems (`createFileSystem`, `createFileSystemWithLib` and layered variants) let tools override files in memory, though file watching is left to the caller.

This is a different shape from the old `ts.createProgram` world, so expect tool maintainers to need time to port. Until your linter or build plugin announces 7.1 support, keep it on whatever version it supports today.

## Content mappers

Content mappers are probably the feature most front-end developers will notice. They let a package tell TypeScript how to pull type-checkable code out of a file format that embeds it. You register mappers in `tsconfig.json` under `contentMappers`, and running them requires the `--runExternalCode` flag, because a mapper is third-party code executing inside the compiler.

According to the announcement, mappers exist or are in progress for **Astro, CSS Modules, Ember, MDX, Svelte and Vue**. In VS Code, they need workspace trust and can be switched off with the `js/ts.contentMappers.enabled` setting. A new `--disableDynamicImportExtensionRewriting` option exists to turn off the extension-rewriting helper for non-literal `import()` and `require()` calls, which can fail in some mapper setups.

## Language and library additions

- **Source phase imports.** `import source mod from "./lib.wasm"` gives you an inert module source before its imports load. For WebAssembly that is a `WebAssembly.Module` you can pass to `WebAssembly.instantiate`. The dynamic form, `import.source()`, is supported too. This needs `--module` set to `esnext`, `nodenext` or `preserve`.
- **Import attributes in ambient modules.** You can now declare wildcard modules keyed on an attribute, such as `declare module "*" with { type: "text" }`, and get an error when a required attribute is missing. TypeScript does not ship these declarations, so you write them yourself.
- **Stable `--target es2026` and `--lib es2026`.** This covers `Math.sumPrecise()`, `Iterator.concat()`, `JSON.rawJSON()`, `Error.isError()`, `Array.fromAsync()`, `getOrInsert` and `getOrInsertComputed` on `Map` and `WeakMap`, and base64/hex methods on `Uint8Array`.
- **New `esnext` library methods** from current proposals, including `Promise.allKeyed`, `Iterator.zip` and `Iterator.prototype.chunks`.

## Speed and memory

The release post lists around 70 optimization pull requests. With four type-checker threads and `--noEmit`, Microsoft's measurements against 7.0 include:

| Codebase | TS 7.0 | TS 7.1 RC | Memory saved |
|---|---|---|---|
| mui-docs | 19.1s | 8.77s | 49.2% |
| sentry | 17.5s | 12.8s | 27.7% |
| vscode | 19.4s | 14.9s | 26.6% |
| bluesky | 3.97s | 3.3s | 28.0% |

The memory drop matters as much as the speed. A type-check that used 7 GB on mui-docs now uses about 3.6 GB, which roughly halves the memory a CI runner needs for that job.

There is also an experimental WebAssembly build, published as `@typescript/typescript-wasip1-wasm`. It runs in browsers, VS Code for the Web and WASI runtimes such as wasmtime, and it already powers the TypeScript Playground.

## Breaking changes to check

- **Stricter distributive conditional types.** Inside a distributed branch, `T` is now treated as a new, narrower type parameter. Code like `A extends B ? never : Show<A, B>` can now error because `B` no longer satisfies `A`'s constraint. The fix is usually to drop an unnecessary constraint or add a conditional check.
- **`lib.d.ts` changes** from regenerated DOM types may change type-checking results.
- **A new error for dynamic imports** under `--rewriteRelativeImportExtensions` in some content mapper setups. The new option above is the workaround.

## What it means for developers

**App teams can mostly upgrade without effort.** If you already run TypeScript 7.0, the listed breaking changes are narrow: the distributive conditional type change mostly affects complex type utilities, and the DOM type changes affect browser code. Run `tsc --noEmit` on the RC now so you find out before the stable release, not after.

**Tooling teams finally have something to build on.** The 7.0 announcement told projects that embed TypeScript, and workflows built on Vue, MDX, Astro and Svelte, to stay on TypeScript 6.0 for now. With 7.1, maintainers of ESLint plugins, documentation tools and code generators have a supported target. The API is new, so expect the first versions of ported tools to be rough.

**Vue, Svelte and Astro type-checking may get simpler.** Today, these ecosystems ship wrapper tools such as `vue-tsc` or `svelte-check` that run the compiler with extra logic. Content mappers move that into the compiler itself. Whether those wrappers go away depends on each framework, and the `--runExternalCode` requirement means teams will have to decide which mapper packages they trust.

If you are setting up linting and formatting alongside the new version, our guide to [TypeScript with ESLint and Prettier](/blog/typescript-eslint-prettier) covers a clean baseline config.

## Sources

- [Announcing TypeScript 7.1 RC](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/) (Microsoft TypeScript blog)
- [Announcing TypeScript 7.1 Beta](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-beta/) (Microsoft TypeScript blog)
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) (Microsoft TypeScript blog)
