---
title: Find and fix memory leaks in Node.js
description: Spot a leak with process.memoryUsage(), capture and compare heap snapshots, read retainers, and fix the usual causes: caches, listeners, timers and closures.
date: 2026-12-12
category: Guides
readingTime: 10
keywords: node.js memory leak, javascript heap out of memory, heap snapshot node, max-old-space-size, process.memoryUsage, chrome devtools memory, retainers, MaxListenersExceededWarning, WeakMap cache, lru cache node
---

A Node.js memory leak rarely shows up on your laptop. In production, memory climbs a little with every request until the process crashes or the container runtime kills it, restarts, and the cycle begins again.

This guide shows how to confirm a leak, find what's holding the memory, and fix the patterns behind most leaks.

## How the V8 heap works, briefly

JavaScript objects live on the V8 heap, and the garbage collector frees them. Its rule: **an object stays alive as long as it can be reached from a root.** Roots include global variables, the call stack, and things Node.js holds on to, such as active timers and open sockets.

The heap has two main generations:

- **New space** is small. New objects go here and are collected often and cheaply, because most objects die young.
- **Old space** holds objects that survived a couple of young collections. It's collected less often, with a more expensive mark-sweep-compact.

So a leak isn't memory the GC "forgot". It's memory that is still **reachable** through a reference you didn't mean to keep: a Map entry nobody deletes, a listener on a long-lived emitter, a closure in a timer.

## Symptoms

- Memory grows under steady load and never comes back down, even when traffic stops.
- Latency rises as GC pauses grow longer and more frequent.
- Eventually the process dies with:

```
<--- Last few GCs --->

[17580:000002B9EBC37000]     5172 ms: Mark-Compact 134.5 (156.8) -> 131.8 (167.8) MB ...

<--- JS stacktrace --->

FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory
```

A variant says `Ineffective mark-compacts near heap limit`; it's the same failure. In the GC line, `134.5 -> 131.8` means a full collection freed almost nothing: the signature of a leak rather than a short spike.

In Docker or Kubernetes, if the container hits its memory limit first, you only get exit code 137 or `OOMKilled`.

## Measure before you guess

`process.memoryUsage()` returns several numbers, and they mean different things:

| Field | What it is |
|---|---|
| `rss` | Total memory the OS has given the process: heap, code, stacks, native allocations |
| `heapTotal` | Memory V8 has reserved for the JS heap |
| `heapUsed` | Memory actually occupied by live JS objects (and garbage not yet collected) |
| `external` | Memory for C++ objects tied to JS objects, including Buffers |
| `arrayBuffers` | The part of `external` used by `ArrayBuffer`s and Buffers |

Log them periodically:

```js
const mb = (n) => (n / 1024 / 1024).toFixed(1);

setInterval(() => {
  const m = process.memoryUsage();
  console.log(
    `rss ${mb(m.rss)}  heapUsed ${mb(m.heapUsed)}  external ${mb(m.external)}`
  );
}, 10_000).unref();
```

`.unref()` stops this timer from keeping the process alive on its own.

How to read the trend:

- **heapUsed is a sawtooth** (rises, drops after GC, rises again) with a flat baseline: healthy.
- **The baseline of heapUsed keeps rising**: a JavaScript leak. Heap snapshots will find it.
- **rss and external grow, heapUsed stays flat**: the memory is outside the JS heap, typically retained Buffers, unconsumed streams or a native addon.

## Why --max-old-space-size isn't a fix

You'll often see this advice:

```bash
node --max-old-space-size=4096 server.js
# or
NODE_OPTIONS=--max-old-space-size=4096 npm start
```

The value is in megabytes and raises the limit of the old space. Check your current limit with:

```bash
node -e "console.log(require('v8').getHeapStatistics().heap_size_limit / 1024 / 1024)"
```

Raising the limit is right when a process legitimately needs more memory, like a big build or a one-off import. For a leak, it only changes **when** you crash, with longer GC pauses on the way.

In containers, keep it below the container's memory limit, leaving room for memory outside the heap, or the kernel kills the process before V8 can print a useful error.

## A reproducible leak

The most common leak is a cache that only grows. Save this as `leak-demo.js`:

```js
// leak-demo.js
const cache = new Map();

function buildReport(id) {
  const rows = [];
  for (let i = 0; i < 1000; i++) rows.push({ i, label: `report ${id} row ${i}` });
  return { id, rows };
}

function getReport(id) {
  let report = cache.get(id);
  if (!report) {
    report = buildReport(id);
    cache.set(id, report);
  }
  return report;
}

let nextId = 0;
setInterval(() => {
  // Simulates requests, each for a report nobody will ask for again
  for (let i = 0; i < 20; i++) getReport(`r-${nextId++}`);
}, 100);

setInterval(() => {
  const mb = (n) => (n / 1024 / 1024).toFixed(1);
  const { rss, heapUsed } = process.memoryUsage();
  console.log(`rss ${mb(rss)} MB  heapUsed ${mb(heapUsed)} MB  cached ${cache.size}`);
}, 2000);
```

Run it with a deliberately small heap so it fails quickly:

```bash
node --max-old-space-size=128 leak-demo.js
```

`heapUsed` climbs with every line, `cached` grows without limit, and within seconds the process dies with `JavaScript heap out of memory`. In a real service the keys would be user IDs or request URLs, and the growth would take days, which is why it slips through testing.

## Taking heap snapshots

A heap snapshot records every object on the heap and what references it.

### With Chrome DevTools

```bash
node --inspect leak-demo.js
```

Open `chrome://inspect` in Chrome or Edge, click **inspect** under your process, go to the **Memory** tab and take a **Heap snapshot**. A full GC runs first, so you only see what's really reachable.

Never expose `--inspect` on a networked production server; the inspector gives full control of the process.

### Without DevTools

For servers, these write a `.heapsnapshot` file you can copy to your machine:

```bash
# On a signal, without restarting (Linux and macOS only)
node --heapsnapshot-signal=SIGUSR2 server.js
kill -USR2 <pid>

# Up to two snapshots as the heap nears its limit, so the evidence survives the crash
node --heapsnapshot-near-heap-limit=2 server.js
```

Or from code, for example behind an admin-only endpoint:

```js
const v8 = require('node:v8');
console.log(`heap snapshot written to ${v8.writeHeapSnapshot()}`);
```

Two warnings: writing a snapshot **pauses the process**, possibly for seconds on a big heap, and needs extra memory while it runs (the Node docs say roughly twice the heap size). On an instance near its limit, the snapshot itself can push it over. If you can, use an instance taken out of the load balancer.

Load a saved file in DevTools via the **Load** button on the Memory tab.

## Comparing snapshots

One snapshot shows what's big. Two or three show what's **growing**.

1. Start the app and warm it up, so legitimate caches fill first.
2. Take snapshot 1.
3. Apply load for a while, ideally repeating the same operation you suspect.
4. Take snapshot 2. Apply more load. Take snapshot 3.

Select snapshot 3 and switch the view from **Summary** to **Comparison**, comparing against snapshot 2. Sort by **Size Delta** or **# Delta**. Object types whose count keeps climbing are your suspects. Alternatively, in snapshot 3's Summary view, pick "Objects allocated between Snapshot 1 and Snapshot 2": anything temporary from that window that is still alive is leaking.

In the demo, the comparison shows thousands of new `Object` entries with `i` and `label` properties, plus their strings and arrays.

### Reading retainers

**Shallow size** is the object's own memory; **retained size** is what would be freed if it were gone, including everything only it keeps alive. A `Map` can be tiny itself yet retain hundreds of megabytes, so sort by retained size.

Click a suspect object and look at the **Retainers** panel below. It shows the chain of references from that object back to a root. In the demo, a row object is held by the `rows` array, held by the report, held by a `Map` entry, held by `cache`. Once you see the chain, you know which line to change. The chain uses your variable and property names, so well-named code is easier to trace.

## The usual causes, and their fixes

### Unbounded caches and Maps

Anything you add to per request and never remove from grows forever. Bound it. A small LRU cache only needs a `Map`, which keeps insertion order:

```js
class LRUCache {
  constructor(max) {
    this.max = max;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key);
    this.map.delete(key); // move to the newest position
    this.map.set(key, value);
    return value;
  }
  set(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.max) {
      this.map.delete(this.map.keys().next().value); // drop the oldest
    }
  }
  get size() {
    return this.map.size;
  }
}

const cache = new LRUCache(200);
```

Swap the demo's `const cache = new Map();` for this and run it again. `cached` stops at 200, `heapUsed` becomes a sawtooth around a flat baseline, and `rss` levels off. That's what a fix looks like.

In production, the `lru-cache` package adds expiry and size limits: `new LRUCache({ max: 500, ttl: 60_000 })`.

### Event listeners that are never removed

```js
// Leaks: one listener per connection, on an emitter that lives forever
io.on('connection', (socket) => {
  priceFeed.on('price', (p) => socket.emit('price', p));
});
```

Each connection adds a listener whose closure holds the `socket`, so disconnected sockets are never collected. Node warns once an event has more than 10 listeners:

```
(node:4120) MaxListenersExceededWarning: Possible EventEmitter memory leak detected. 11 price listeners added to [EventEmitter]. Use emitter.setMaxListeners() to increase limit
```

Run with `node --trace-warnings` to get a stack trace showing where the listener was added. Don't silence the warning with `setMaxListeners(0)`; remove the listener when its owner goes away:

```js
io.on('connection', (socket) => {
  const onPrice = (p) => socket.emit('price', p);
  priceFeed.on('price', onPrice);
  socket.on('disconnect', () => priceFeed.off('price', onPrice));
});
```

Use `once()` for one-shot listeners. With `EventTarget`, `addEventListener(type, fn, { signal })` lets one `abort()` remove them all.

### Timers that are never cleared

An active `setInterval` is a root: its callback and everything it closes over stay alive until `clearInterval`. A `setInterval(() => refresh(session), 30_000)` that's never cleared holds `session` forever. Keep the handle and clear it when the work ends:

```js
function watch(session) {
  const timer = setInterval(() => refresh(session), 30_000);
  session.onClose(() => clearInterval(timer));
}
```

`timer.unref()` doesn't help: it lets the process exit, but the timer still runs and holds its closure.

### Closures holding large objects

```js
function handleUpload(buffer) {
  return () => console.log(`processed ${buffer.length} bytes`); // keeps buffer alive
}
```

If that function is stored somewhere long-lived, the whole buffer stays in memory. Copy out only what the closure needs:

```js
function handleUpload(buffer) {
  const size = buffer.length;
  return () => console.log(`processed ${size} bytes`);
}
```

V8 shares one context between closures created in the same scope, so a big variable used by **one** closure can be kept alive by **another** that never touches it.

### Global arrays and module-level state

Module-level variables live for the whole process. An array that collects "recent requests", metrics or debug data on every request grows forever unless you cap it (`if (requestLog.length > 1000) requestLog.shift()`) or send the data out of the process, to a log file or metrics system.

### Promises that never settle

An unreferenced pending promise is collected like any object. The leak comes when something long-lived holds the way to settle it, like a Map of in-flight requests: if a reply never arrives, the entry and everything the waiting caller holds stay forever. Add a timeout that cleans up:

```js
const pending = new Map();

socket.on('reply', ({ id, data }) => {
  pending.get(id)?.(data);
  pending.delete(id);
});

function call(id, message, ms = 10_000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`request ${id} timed out`));
    }, ms);
    pending.set(id, (data) => {
      clearTimeout(timer);
      resolve(data);
    });
    socket.send(message);
  });
}
```

## WeakMap and WeakRef

A `WeakMap` entry disappears when its key object is no longer reachable elsewhere, which makes it right for attaching data to objects you don't own:

```js
const metadata = new WeakMap();

function tag(req, info) {
  metadata.set(req, info); // removed automatically once req is collected
}
```

Keys must be objects, and you can't list or count entries, so it's no substitute for a cache keyed by strings.

`WeakRef` and `FinalizationRegistry` let you reference an object without keeping it alive and get notified after collection. They suit caches of re-creatable objects, but the GC gives no timing guarantees and a finalizer may never run, so never rely on them for cleanup that must happen, like closing files.

## Verifying the fix

- Rerun the same load for longer than the leak took to show, and check the `heapUsed` **baseline** goes flat.
- Take a new pair of snapshots; the suspect type should no longer grow in the Comparison view.
- For a regression test, run with `--expose-gc`, call `global.gc()` before each `heapUsed` reading, repeat the operation a few thousand times, and assert memory stays within a margin.

## Quick reference

| Task | How |
|---|---|
| Watch memory | `process.memoryUsage()` every few seconds |
| Check heap limit | `require('v8').getHeapStatistics().heap_size_limit` |
| Raise the limit (not a fix) | `--max-old-space-size=4096` |
| Inspect live | `node --inspect app.js`, then `chrome://inspect` → Memory |
| Snapshot on signal | `--heapsnapshot-signal=SIGUSR2`, then `kill -USR2 <pid>` |
| Snapshot from code | `v8.writeHeapSnapshot()` |
| Snapshot before crash | `--heapsnapshot-near-heap-limit=2` |
| Find listener leaks | `node --trace-warnings` |

Checklist: confirm the heapUsed baseline rises, take three snapshots under load, compare the last two, follow the retainers of the fastest-growing type, fix the cause, and rerun the load to confirm a flat baseline.
