---
title: Setting up TypeScript, ESLint and Prettier: a complete guide for Veyra and VS Code
description: Set up TypeScript, ESLint flat config with typescript-eslint, and Prettier: config files, npm scripts, format on save, CI and fixes for common errors.
date: 2026-10-03
updated: 2026-12-12
category: Guides
readingTime: 9
keywords: eslint flat config typescript, typescript-eslint setup, eslint prettier typescript, eslint.config.mjs, eslint-config-prettier flat, format on save, eslint github actions, veyra typescript
---

TypeScript catches type errors, ESLint catches bugs and risky patterns, and Prettier makes every file look the same.
Together they're the standard toolkit for JavaScript and TypeScript projects. This guide sets all three up from
scratch with current configuration formats, wires them into your editor and CI, and fixes the errors people hit most
often.

Each tool has one job:

| Tool | Job |
|---|---|
| TypeScript (`tsc`) | Checks types |
| ESLint with typescript-eslint | Finds bugs and enforces code rules |
| Prettier | Formats code |

Keeping those jobs separate is what makes the setup painless: ESLint doesn't argue about formatting, and Prettier
doesn't try to find bugs.

## Before you start

You need Node.js and a project with a `package.json`. Check Node.js:

```bash
node --version
```

If it isn't found, install the LTS version from [nodejs.org](https://nodejs.org). For a new project, run
`npm init -y` and then `npx tsc --init` to create a `tsconfig.json`.

## 1. Install the packages

Install everything as development dependencies:

```bash
npm install --save-dev eslint @eslint/js typescript typescript-eslint
npm install --save-dev --save-exact prettier
npm install --save-dev eslint-config-prettier
```

Prettier's docs recommend `--save-exact`, because even a patch release can change formatting slightly, and you want
everyone on the team (and CI) to produce the same output.

## 2. Create the ESLint config

ESLint now uses **flat config**: a single `eslint.config.js`, `eslint.config.mjs` or `eslint.config.cjs` in the project
root. The older `.eslintrc` files are the legacy format. Use the `.mjs` extension so `import` works whether or not your
`package.json` has `"type": "module"`.

Create `eslint.config.mjs`:

```js
// @ts-check
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

export default defineConfig([
  globalIgnores(['dist/', 'build/', 'coverage/']),
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
  },
  eslintConfigPrettier,
]);
```

What each part does:

- `defineConfig` is a helper built into current ESLint versions. It gives you type checking in the editor and lets
  you use `extends` inside a config object.
- `globalIgnores` lists folders ESLint should never look at, such as build output. It replaces `.eslintignore`.
- `js.configs.recommended` is ESLint's own recommended rules; `tseslint.configs.recommended` adds the TypeScript
  parser and typescript-eslint's recommended rules.
- `eslintConfigPrettier` turns **off** every rule that would conflict with Prettier. It must come **last**, so it
  can override the configs before it. Import it from `eslint-config-prettier/flat`.

You may also see `tseslint.config(...)` in older guides and projects. It does the same job and still works, but the
typescript-eslint docs now show `defineConfig` from `eslint/config`.

### Optional: rules that use type information

typescript-eslint can also run rules that ask TypeScript about types, such as catching a promise you forgot to
`await`. They're slower but catch real bugs. Add a block for your TypeScript files:

```js
  {
    files: ['**/*.{ts,mts,cts}'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
```

Put it before `eslintConfigPrettier`. `projectService` tells the parser to find the `tsconfig.json` for each file
automatically. For stricter checks, use `strictTypeChecked` instead of `recommendedTypeChecked`.

### Node.js or browser globals

`js.configs.recommended` includes `no-undef`, which flags names like `process` or `window` in `.js` files unless
ESLint knows they exist. Install the `globals` package and declare the environment:

```bash
npm install --save-dev globals
```

```js
import globals from 'globals';

// inside the config object for your files:
languageOptions: { globals: { ...globals.node, ...globals.browser } },
```

TypeScript already knows these names, so typescript-eslint turns `no-undef` off for TypeScript files.

## 3. Configure Prettier

Create an empty `.prettierrc` so editors know the project uses Prettier, plus a `.prettierignore`:

```bash
node --eval "fs.writeFileSync('.prettierrc','{}\n')"
node --eval "fs.writeFileSync('.prettierignore','# Ignore artifacts:\nbuild\ncoverage\n')"
```

`{}` means Prettier's defaults, which is a fine place to start. If you want changes, add a few options:

```json
{
  "singleQuote": true,
  "printWidth": 100
}
```

Prettier also skips files listed in `.gitignore`, and it never formats `node_modules`.

## 4. Add npm scripts

Add these to `package.json`:

```json
{
  "scripts": {
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier . --write",
    "format:check": "prettier . --check",
    "typecheck": "tsc --noEmit"
  }
}
```

Then:

1. `npm run format` formats the whole project once. Commit that as its own change, so formatting doesn't hide real
   changes in later reviews.
2. `npm run lint` reports problems; `npm run lint:fix` fixes the ones ESLint can fix safely.
3. `npm run typecheck` runs the TypeScript compiler without writing any files. ESLint doesn't report type errors, so
   you need this step too.

## 5. Format and lint in your editor

### In Veyra

Veyra comes with built-in web tools that use the same language servers as VS Code. Open **Extensions → Built-in
web tools** and install:

- **TypeScript & JavaScript**: errors as you type from your real `tsconfig.json`, completions with auto-imports,
  go to definition (<kbd>F12</kbd>), rename across files (<kbd>F2</kbd>) and quick fixes.
- **ESLint**: uses your project's own ESLint version and config (flat or classic), shows problems as you type, and
  offers lightbulb fixes for one problem or every fixable problem in the file.
- **Prettier**: format with <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> (<kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd> on
  macOS), or turn on **Settings → Files → Format on save**. Veyra prefers your project's Prettier from
  `node_modules`, so its version and `.prettierrc` apply exactly.

These tools need Node.js 18 or newer. On macOS and Linux, Veyra finds Node.js from Homebrew, nvm, Volta, fnm and
asdf, even when you start it from the Dock. Each tool is installed into Veyra's own app folder, never into your
project, and installs run without package install scripts.

### In VS Code

Install the **ESLint** (`dbaeumer.vscode-eslint`) and **Prettier - Code formatter** (`esbenp.prettier-vscode`)
extensions, then add this to `.vscode/settings.json`:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
```

Every save now formats the file with Prettier and applies ESLint's automatic fixes. Committing this file keeps the
whole team on the same behaviour.

## 6. Check everything in CI

Run the same checks on every pull request, so nothing unformatted or broken reaches `main`. Create
`.github/workflows/lint.yml`:

```yaml
name: Lint

on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npm run format:check
      - run: npm run lint
      - run: npm run typecheck
```

`npm ci` installs exactly what's in `package-lock.json`, so CI uses the same tool versions as your machine. If
any step fails, the job fails and the pull request shows a red check.

## Common errors and how to fix them

| Problem | Fix |
|---|---|
| ESLint says it couldn't find an `eslint.config` file | Put `eslint.config.mjs` in the folder you run ESLint from, usually the project root |
| `Cannot use import statement outside a module` | Rename `eslint.config.js` to `eslint.config.mjs`, or add `"type": "module"` to `package.json` |
| `'process' is not defined` (`no-undef`) | Add `globals.node` (or `globals.browser`) as shown above |
| A file "was not found by the project service" | Typed linting only covers files your `tsconfig.json` includes. Add the file to `include`, or limit the typed block's `files` |
| ESLint and Prettier fight, and the file changes on every save | Make sure `eslintConfigPrettier` is the last entry, then run `npx eslint-config-prettier src/index.ts` to list conflicting rules |
| Formatting ignores `.prettierrc` | Keep it in the project root, and install Prettier in the project so the editor uses that version |
| ESLint is slow | Add build output to `globalIgnores`, and use typed rules only for TypeScript files |
| No types from libraries | Run `npm install` so type definitions in `node_modules` are available |

In Veyra, a tool that says "Failed to start" shows its last error on its page in Extensions, with a **Restart**
button. In VS Code, open **View → Output** and pick **ESLint** or **Prettier** from the dropdown to see what went
wrong.

Still stuck? [Open an issue](https://github.com/fcopensource/veyraeditor/issues) with your Veyra version and the
tool's error message.
