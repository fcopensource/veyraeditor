---
title: "Regular expressions for developers: a practical guide"
description: Core regex syntax with runnable examples, groups, lookarounds, flags, editor find-and-replace, JavaScript vs Python, real patterns and catastrophic backtracking.
date: 2026-12-12
category: Guides
readingTime: 10
keywords: regex tutorial, regular expressions javascript, python regex, regex named groups, regex lookahead lookbehind, greedy vs lazy regex, regex find and replace capture groups, catastrophic backtracking, regex email validation, regex cheat sheet
---

Most developers use regular expressions the same way: copy a pattern from somewhere, try it on two strings, and hope. That works until a pattern matches too much, misses an edge case, or hangs a server. This guide covers the parts of regex you actually use day to day, with examples you can paste into a Node.js or Python prompt, and the mistakes worth knowing about before they bite.

The examples use JavaScript unless noted. Python differences have their own section.

## The core syntax

A regex is a pattern that's tried against a string, position by position. Most characters match themselves. These don't:

| Syntax | Matches |
| --- | --- |
| `.` | Any character except a newline |
| `\d` `\w` `\s` | Digit, word character (`[A-Za-z0-9_]`), whitespace |
| `\D` `\W` `\S` | The opposites |
| `[abc]` `[a-z]` | One character from the set or range |
| `[^abc]` | One character *not* in the set |
| `^` `$` | Start and end of the string (or line, with the `m` flag) |
| `\b` | A word boundary: between a `\w` and a non-`\w` |
| `a|b` | `a` or `b` |
| `*` `+` `?` | 0 or more, 1 or more, 0 or 1 |
| `{3}` `{2,5}` `{2,}` | Exactly 3, 2 to 5, 2 or more |
| `( )` | A capturing group |
| `\` | Escapes a special character: `\.`, `\(`, `\$` |

Try a few in Node:

```js
/\d{3}-\d{4}/.test('call 555-0199')        // true
'order #4512, #88'.match(/#\d+/g)           // [ '#4512', '#88' ]
/^\w+$/.test('user_name1')                  // true
/^\w+$/.test('user-name')                   // false: '-' isn't \w
'cat catalog concat'.match(/\bcat\b/g)      // [ 'cat' ]
```

The last one shows why `\b` matters. Without it, `/cat/g` finds three matches, including the ones inside `catalog` and `concat`.

### Escaping

Inside a pattern, `. * + ? ^ $ { } ( ) | [ ] \ /` have meaning. To match them literally, escape them. A classic bug is matching a filename or version with an unescaped dot:

```js
/1.2.3/.test('1x2y3')     // true, because . matches anything
/1\.2\.3/.test('1x2y3')   // false
```

When you build a regex from user input, escape it first. Python has `re.escape()`. JavaScript has `RegExp.escape()` in recent runtimes (Node.js 24 and current browsers); in older ones, use:

```js
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
new RegExp(escape('price (USD)'))   // /price \(USD\)/
```

## Greedy vs lazy

Quantifiers are **greedy**: they take as much as they can, then give back only if the rest of the pattern fails. That surprises people with HTML-like text:

```js
const s = '<b>bold</b> and <i>italic</i>';
s.match(/<.+>/)[0]     // '<b>bold</b> and <i>italic</i>'
s.match(/<.+?>/)[0]    // '<b>'
```

Adding `?` after a quantifier (`+?`, `*?`, `??`, `{2,5}?`) makes it **lazy**: it takes as little as possible.

Lazy quantifiers work, but a negated character class is usually clearer and faster, because it says exactly what may appear:

```js
s.match(/<[^>]+>/g)    // [ '<b>', '</b>', '<i>', '</i>' ]
```

"Anything except the closing character" is a pattern you'll use constantly: `"[^"]*"` for a quoted string, `\([^)]*\)` for parentheses without nesting.

## Groups

Parentheses do two jobs: they group things for quantifiers and alternation, and they **capture** what matched.

```js
const m = 'v2.14.3'.match(/v(\d+)\.(\d+)\.(\d+)/);
m[0]  // 'v2.14.3'  (whole match)
m[1]  // '2'
m[3]  // '3'
```

If you only need grouping, use a non-capturing group `(?:...)`. It keeps the group numbers tidy:

```js
/^(?:https?|ftp):\/\/([^/]+)/.exec('https://example.com/docs')[1]   // 'example.com'
```

### Named groups

Numbered groups get confusing past two or three. Name them:

```js
const re = /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/;
const { year, month, day } = '2026-12-12'.match(re).groups;
// year '2026', month '12', day '12'

'2026-12-12'.replace(re, '$<day>/$<month>/$<year>')   // '12/12/2026'
```

### Backreferences

A group can be referred to later in the same pattern with `\1` (or `\k<name>`). This finds accidentally doubled words:

```js
'this is is a test'.match(/\b(\w+)\s+\1\b/)[0]   // 'is is'
```

## Lookahead and lookbehind

Lookarounds check what's next to the current position without including it in the match.

| Syntax | Meaning |
| --- | --- |
| `(?=...)` | Followed by |
| `(?!...)` | Not followed by |
| `(?<=...)` | Preceded by |
| `(?<!...)` | Not preceded by |

Extract an amount without the currency sign:

```js
'Total: $42.50'.match(/(?<=\$)\d+(?:\.\d{2})?/)[0]   // '42.50'
```

Match `.js` files but not `.test.js`:

```js
const re = /^(?!.*\.test\.js$).*\.js$/;
re.test('app.js')        // true
re.test('app.test.js')   // false
```

Because lookaheads don't consume anything, you can stack them to require several conditions in any order. This is the usual "at least one digit and one lowercase letter, minimum 8 characters" check:

```js
/^(?=.*\d)(?=.*[a-z]).{8,}$/.test('hunter42x')   // true
```

## Flags

| JS | Python | Effect |
| --- | --- | --- |
| `g` | (use `findall`, `finditer`, `sub`) | Find all matches, not just the first |
| `i` | `re.I` | Case-insensitive |
| `m` | `re.M` | `^` and `$` match at every line |
| `s` | `re.S` | `.` also matches newlines |
| `u` / `v` | default for `str` | Unicode-aware matching |
| `y` | (no direct equivalent) | Sticky: match only at `lastIndex` |
| (none) | `re.X` | Verbose: whitespace and `#` comments allowed in the pattern |

Python's `re.X` deserves more use. Long patterns become readable:

```python
import re

semver = re.compile(r"""
    ^(\d+)       # major
    \.(\d+)      # minor
    \.(\d+)      # patch
    (?:-([\w.]+))?   # optional pre-release
    $
""", re.X)

semver.match("1.4.0-beta.2").groups()   # ('1', '4', '0', 'beta.2')
```

### The `g` flag trap in JavaScript

A regex with `g` (or `y`) remembers where its last match ended in `lastIndex`. Reusing it with `test()` gives alternating results:

```js
const re = /a/g;
re.test('a');   // true  (lastIndex is now 1)
re.test('a');   // false (search starts at 1, fails, resets to 0)
re.test('a');   // true
```

This bites in `array.filter(s => re.test(s))`. Drop the `g` for `test()`, or create the regex inside the function. Conversely, `replaceAll` and `matchAll` require it: `'a-b'.replaceAll(/-/, '+')` throws a `TypeError` (in Node.js: `String.prototype.replaceAll called with a non-global RegExp argument`).

## Find and replace in your editor

Regex search-and-replace in an editor is where regex pays for itself. In VS Code, open **Replace** (`Ctrl+H`, or `Ctrl+Shift+H` across files) and turn on the `.*` toggle. JetBrains IDEs have the same toggle. Both use `$1`, `$2` for groups in the replacement.

Convert CommonJS requires to imports:

```text
Find:     const (\w+) = require\('([^']+)'\);
Replace:  import $1 from '$2';
```

`const express = require('express');` becomes `import express from 'express';`.

Swap `lastName, firstName` to `firstName lastName`:

```text
Find:     ^(\w+), (\w+)$
Replace:  $2 $1
```

Strip trailing whitespace from every line by finding `[ \t]+$` and replacing with nothing.

A few habits that prevent damage:

- Check the match count the editor shows before replacing. A count much bigger than expected means the pattern is too broad.
- Use **Replace** one at a time for the first few matches, then **Replace All**.
- Limit multi-file replaces with the "files to include" field, for example `src/**/*.js`.
- Commit first, so `git diff` shows exactly what changed and `git restore` can undo it. (More in [how to undo almost anything in Git](/blog/undo-mistakes-in-git).)

## JavaScript vs Python

The core syntax is the same; the differences are in the edges and the APIs.

| Topic | JavaScript | Python |
| --- | --- | --- |
| Literal | `/\d+/g` | `re.compile(r"\d+")`, always use raw strings |
| Named group | `(?<name>...)` | `(?P<name>...)` |
| Group in replacement | `$1`, `$<name>` | `\1`, `\g<name>` |
| Whole match in replacement | `$&` | `\g<0>` |
| Lookbehind | Any length | Fixed length only |
| `\d` on Unicode | ASCII digits only | Any Unicode digit, unless `re.A` |
| `$` without multiline | End of string | End of string, *or* before a final `\n` |
| Match from the start only | Anchor with `^` | `re.match()` anchors at the start |
| Match the whole string | `^...$` | `re.fullmatch()` |
| Atomic groups, possessive quantifiers | No | Yes, since Python 3.11 |

Three of these cause real bugs.

**Raw strings.** In Python, `"\b"` is a backspace character, not a word boundary. Write `r"\bword\b"`.

**`$` and the trailing newline.** In Python, `^\d+$` accepts a string that ends in a newline:

```python
re.match(r"^\d+$", "123\n")      # matches
re.fullmatch(r"\d+", "123\n")    # None
```

If you validate input, use `fullmatch` (or `\Z` instead of `$`).

**Unicode digits.** Python's `\d` matches characters like `٣` (Arabic-Indic three), so `int()` might receive something you didn't expect. Use `[0-9]` or the `re.A` flag when you mean ASCII digits.

The equivalent of a JavaScript `replace` with named groups, in Python:

```python
re.sub(r"(?P<y>\d{4})-(?P<m>\d{2})-(?P<d>\d{2})", r"\g<d>/\g<m>/\g<y>", "2026-12-12")
# '12/12/2026'
```

## Ten useful patterns, with caveats

1. **Trailing whitespace** (with `m`): `/[ \t]+$/gm`. Uses `[ \t]` rather than `\s` so it doesn't eat line breaks.

2. **Collapse runs of blank lines**: replace `/\n{3,}/g` with `'\n\n'`. On Windows files, normalise `\r\n` first or use `/(\r?\n){3,}/g`.

3. **ISO date shape**: `/^\d{4}-\d{2}-\d{2}$/`. This checks format only; it accepts `2026-02-31`. Parse the date to check it exists.

4. **Email, loosely**: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`. Don't try to fully validate email with regex. The real grammar allows quoted local parts, comments and international domains, and the full regex is unreadable. Even a perfect pattern can't tell you the mailbox exists. Check the basic shape, then send a confirmation link.

5. **Hex colour**: `/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i`. Covers `#fff`, `#ffff`, `#ffffff` and `#ffffffff` (with alpha).

6. **IPv4 address**: `/^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/`. Correct but hard to read. Prefer `net.isIPv4()` in Node or the `ipaddress` module in Python.

7. **Semantic version, simplified**: `/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/`. Accepts leading zeros, which the spec forbids. The semver project publishes a strict pattern if you need one.

8. **Thousands separators**: `'1234567'.replace(/\B(?=(\d{3})+(?!\d))/g, ',')` gives `'1,234,567'`. It breaks on decimals (`'1234.5678'` becomes `'1,234.5,678'`) and ignores locales. `Intl.NumberFormat` is the right tool for display.

9. **`key=value` pairs from a log line**: `/(\w+)=("[^"]*"|\S+)/g`. Handles quoted values with spaces. Try it with `[...line.matchAll(re)]`.

10. **camelCase to snake_case**: `s.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase()`. `userId` becomes `user_id`, but `userIDNumber` becomes `user_idnumber`. Acronyms need a second rule, `/([A-Z]+)([A-Z][a-z])/g` to `'$1_$2'`, run first.

A pattern isn't done until you've tried it on strings that should *fail*. Keep a short list of negatives next to each one, or better, put them in a unit test.

## Catastrophic backtracking

Most regex engines, including JavaScript's and Python's, use backtracking: when part of a pattern fails, they go back and try a different split. Usually that's cheap. With nested quantifiers that can match the same text in many ways, the number of splits grows exponentially.

The textbook case:

```js
const re = /^(\w+\s?)*$/;   // "words separated by optional spaces"

const s = 'a'.repeat(25) + '!';
console.time('match');
re.test(s);
console.timeEnd('match');
```

The `!` makes the match fail, but only after the engine has tried every way to split 25 letters between `\w+` and the outer `*`. Because `\s?` is optional, `aaaa` can be one `\w+` or four or anything in between: roughly 2^24 splits. Each extra character about doubles the time. Start at 20 and increase by one to see it climb; at a few dozen characters it won't finish in any reasonable time.

In a Node.js server this blocks the event loop, so every request stalls. That's a real denial-of-service class, known as ReDoS, and it comes from inputs as innocent as a long form field.

### The safe rewrite

Make each piece of text matchable in only one way. Here, require the space between words instead of making it optional:

```js
const safe = /^\w+(?:\s\w+)*$/;
safe.test('a'.repeat(100000) + '!');   // false, instantly
safe.test('hello big world');          // true
```

Now `\w+` must be followed by exactly one whitespace character before the next word starts, so there's only one way to divide the input.

Warning signs to look for in a pattern:

- A quantifier inside a quantified group: `(a+)+`, `(\w*)*`, `(.*,)*`
- Alternatives that overlap: `(\w|\d)+`, since `\d` is a subset of `\w`
- `.*` repeated several times in one pattern, followed by something that can fail

Other defences:

- **Limit input length** before matching. A 200-character cap turns exponential into tolerable.
- **Python 3.11+** supports atomic groups and possessive quantifiers, which forbid backtracking into a group: `^(?>\w+\s?)*$` or `\w++`.
- **Use a linear-time engine** for patterns from untrusted sources. RE2 (Go's `regexp`, and bindings for Node and Python) guarantees linear time, at the cost of backreferences and lookarounds.

## Quick reference

- [ ] Escape `.` and other metacharacters; use `re.escape` or an escape helper for user input.
- [ ] Prefer `[^x]*` over `.*?` when you know the delimiter.
- [ ] Use `(?:...)` unless you need the capture; name groups you do need.
- [ ] Anchor validation patterns: `^...$` in JS, `re.fullmatch` in Python.
- [ ] Python: raw strings always; `[0-9]` when you mean ASCII digits.
- [ ] JS: no `g` with `test()` on a shared regex; `g` required for `replaceAll` and `matchAll`.
- [ ] Editor replace: check the match count, use `$1`, commit before Replace All.
- [ ] Test strings that should fail, not just ones that should pass.
- [ ] No nested quantifiers over overlapping text; cap input length.
- [ ] Reach for a parser or library for email, URLs, IPs, dates, HTML and numbers.
