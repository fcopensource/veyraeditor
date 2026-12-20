---
title: Python 3.16.0a3 adds the ?? None-coalescing operator and regex set operations
description: Python 3.16.0a3 is a testing alpha that adds the ?? operator (PEP 824) and new set operations and Unicode property matching in the re module.
date: 2026-12-20
category: Tech News
readingTime: 4
keywords: Python 3.16 alpha, Python ?? operator, PEP 824, Python None coalescing, Python re set operations, Python 3.16.0a3, Python alpha testing, Python regex Unicode properties
---

The Python core team released Python 3.16.0a3 on December 15, 2026. It is a preview build meant for testing, not for production. The most visible language change is the new `??` operator, which returns a fallback value when the left-hand side is `None`. Developers who maintain libraries or applications have a useful window now to find regressions before the beta freeze.

## What changed

The alpha is the third of seven planned alphas for the 3.16 series. The release notes describe a handful of highlights compared with 3.15, and two of them matter most for day-to-day code.

The first is the None-coalescing operator, specified in PEP 824. For an expression `x ?? y`, Python evaluates `x` first. If `x` is not `None`, that value is the result. Otherwise, Python evaluates `y` and returns it. The change was contributed by Marc Mueller in gh-162540.

The second is the `re` module. The release page says the module now supports nested character sets, set operations such as intersection and difference, and matching by Unicode property, for example uppercase letters. The release page gives only a summary of these features, so check the full What's New section before relying on exact syntax.

The alpha also includes several changes that are not language features:

- Faster interpreter startup, plus optimizations to garbage collection and the construction of built-in objects.
- C implementations of `uuid4()` and `uuid7()`. The release notes say generation is about 15 to 30 times faster than the pure Python code in microbenchmarks.
- Better `SyntaxError` messages. When you write a keyword from another language, such as `switch` or `function`, the error now suggests the Python equivalent. Mistakes like `&&` and `||` get hints toward `and`/`&` and `or`/`|`.
- An `ssl` module that supports Encrypted Client Hello when built against OpenSSL 4.0 or later.
- Build support for tvOS, watchOS, and visionOS. The release notes say these platforms are not yet in the supported platform tiers of PEP 11.
- Multidimensional `memoryview` slicing that does not copy the underlying data.

## Availability and schedule

The release page links to an installer for macOS, a Windows install manager, and an XZ-compressed source tarball, along with a Gzipped tarball and checksums. Treat all of these as test builds.

The schedule is fixed by the release page. Features can still land until beta 1 on May 4, 2027. Feature changes stop after that, and the first release candidate is planned for July 27, 2027. The final release is planned for October 5, 2027. The next alpha, 3.16.0a4, is scheduled for January 12, 2027, and the full schedule is in PEP 826.

The page also notes that Steve Dower has stepped down as the Windows release manager, and that the core team is looking for a successor. Windows on Arm remains a Tier 2 platform.

## How to try the ?? operator

The operator is only usable on this alpha or a later build, so do not run it on an interpreter from the 3.15 line. Here is a small example that matches the semantics in the What's New page:

```python
configured_timeout = None
timeout = configured_timeout ?? 30
print(timeout)  # 30

configured_timeout = 0
timeout = configured_timeout ?? 30
print(timeout)  # 0
```

The second case is the point of the operator. A value of `0` is kept, because only `None` triggers the fallback.

To test your code, install the alpha in a separate environment, run your test suite, and file any regressions on the CPython issue tracker, as the release page asks. Do not deploy the alpha to production.

## What it means for developers

The `??` operator is a narrow tool with a precise rule, and that precision is the reason to adopt it. Code that uses `or` to supply defaults treats every falsy value as missing, including `0`, `""`, and empty lists. That can hide real values, such as a timeout of zero or an empty string typed by a user. `??` only reacts to `None`, so it fits configuration values, optional function arguments, and database fields where `None` means "not set." It is also a poor fit where you want falsy values to fall through, so audit each replacement rather than swapping every `or` for `??`.

Library authors should think about compatibility. Any code that uses `??` will fail to parse on interpreters older than 3.16. If your library supports several Python versions, keep the operator out of the public code path until your minimum supported version reaches 3.16, or use a separate code path for older versions.

The `re` changes will matter most to teams that parse text in several languages or write validators with complex character classes. Set operations and Unicode property matching can replace long character lists and fragile workarounds. Because the alpha is still changing, wait for the beta before you rewrite production patterns around the new syntax.

What to do next: install 3.16.0a3 in a throwaway environment, run your tests and linters, and try the `??` operator and any new `re` patterns against your own data. Report anything that breaks before beta 1 on May 4, 2027, when features stop being added.

## Sources

- [Python Release Python 3.16.0a3](https://www.python.org/downloads/release/python-3160a3/) (Python.org)
- [What's new in Python 3.16](https://docs.python.org/3.16/whatsnew/3.16.html) (Python documentation)
