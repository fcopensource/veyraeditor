---
title: Chrome 159 is stable: 273 security fixes, WebTransport upgrades and cross-origin iframe prerendering
description: Chrome 159 reached stable on December 8 with 273 security fixes, WebTransport additions, CSS fixes and a passkey origin trial. Chrome 160 is in early stable.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Chrome 159, Chrome 159 stable, Chrome 159 security fixes, Chrome 159 developer features, WebTransport congestion control, prerender cross-origin iframes, Supports-Loading-Mode header, Chrome 160 early stable
---

Google promoted **Chrome 159** to the stable channel for Windows, Mac and Linux on December 8, 2026, as version 159.0.8154.58 (with .59 on some Windows and Mac builds). The release is large on the security side, with **273 security fixes**, while the web platform changes are smaller and focus on WebTransport, a handful of CSS corrections and a new passkey origin trial. A day later, Chrome 160 started rolling out to a small group of users as an early stable release.

## The security fixes

The stable channel post lists 273 security fixes. The visible list starts with six rated **critical**:

- CVE-2026-147933: buffer overflow in ANGLE
- CVE-2026-148045: buffer overflow in Dawn
- CVE-2026-147989: uninitialized variable in Dawn
- CVE-2026-147913: use after free in ANGLE
- CVE-2026-147937: use after free in WebAudio
- CVE-2026-147970: buffer overflow in ShapeDetection

Many of the high-severity entries also sit in the graphics stack (ANGLE, Dawn, WebGL and the GPU process), along with fixes in V8, WebRTC, Autofill, Passwords and Payments. As usual, Google says it may keep bug details restricted until most users have updated. The post does not say any of these bugs were exploited in the wild. Chrome for Android 159 (159.0.8154.58) shipped on the same day with the same security fixes.

Chrome updates itself, but you can force it now from **Settings > About Chrome**, then relaunch. On managed fleets, check that your update policies aren't holding machines on 158.

## CSS changes

None of these is a new feature. They fix behavior to match the specs, and one or two may change how existing pages render:

- **`AccentColor` and `AccentColorText`** now reflect the element's effective `accent-color` instead of only the system accent, so custom accent styling and form controls stay consistent.
- **Background layer counts.** The computed `background-*` longhands now keep exactly as many comma-separated values as you wrote, instead of being repeated or truncated to match the number of `background-image` layers. Scripts that read computed background styles may see different results.
- **`CSSImportRule.styleSheet`** returns `null` when an `@import` has no stylesheet, including when its `supports()` condition is false. Code that walks stylesheets should check for `null`.
- **Scroll snap for single-axis containers** (listed as pending review): a container that scrolls on one axis only handles snapping on that axis and passes the other axis to the nearest ancestor that scrolls that way.

## WebTransport gets five additions

WebTransport, the HTTP/3-based API for low-latency streams and datagrams, gets most of this release's new API surface:

- A **`congestionControl`** constructor option with values `"default"`, `"throughput"` or `"low-latency"`, so a game or live video session can tell the browser what it cares about.
- **`datagramsReadableType`**: set it to `"bytes"` to get a byte stream that supports BYOB reads for incoming datagrams.
- **`createWritable()`** for datagrams, with `sendGroup` and `sendOrder` for prioritizing queued data.
- **`exportKeyingMaterial()`**, which returns keying material bound to the session, useful for tying application-level auth to a specific connection.
- A **`WebTransportReceiveStream`** interface whose `getStats()` reports bytes received from the network and bytes read by the app.

```js
const wt = new WebTransport("https://example.com:4433/game", {
  congestionControl: "low-latency",
  datagramsReadableType: "bytes",
});
await wt.ready;
```

## Prerendering, Sanitizer and other changes

- **Prerendering cross-origin iframes.** Prerendered pages can now prerender their cross-origin iframes too, if the top-level response opts in with the header `Supports-Loading-Mode: prerender-cross-origin-frames`. This matters for pages whose main content sits in an embedded frame, such as checkout or video players.
- **Sanitizer API.** A new `javascriptURLs` option in `SanitizerConfig` makes stripping `javascript:` URLs an explicit setting instead of a side effect of which method you call. Behavior is unchanged if you don't set it.
- **Service Worker static routing.** When a `race-network-and-fetch-handler` request is cancelled before headers arrive, `fetch()` now rejects with a distinct `TypeError` message instead of "Failed to fetch."
- **Web Speech API** results gain `speechStartTime` and `speechEndTime`, which makes it easier to line up transcripts with media for subtitles.
- **MediaSession** `setMicrophoneActive()` and `setCameraActive()` now return a promise, as the W3C spec requires.

## Passkey origin trial

Chrome 159 starts an origin trial for **Web Authentication Conditional UI Passive Mode**, a new mode for `navigator.credentials.get()`. It shows a non-modal sign-in suggestion for passkeys or passwords without autofill, so a site doesn't need a login form on the page to offer sign-in. Sites can register for the trial through Chrome's origin trials program.

## Chrome 160 in early stable

On December 9, Google began rolling out Chrome 160 (160.0.8195.19/.20) to a small percentage of Windows and Mac users, and 160.0.8195.35 to some Android users. Chrome 160 is also in the beta channel. If you run automated browser tests, this is the moment to add a beta run so problems show up before the wider rollout.

## What it means for developers

**Update first, then test rendering.** Six critical bugs, mostly in GPU and graphics code, are a reason to make sure your team's browsers and any headless Chrome in CI have moved to 159. Pinned Chrome versions in Puppeteer or Playwright setups are easy to forget.

**Check stylesheet tooling and computed-style tests.** The `CSSImportRule.styleSheet` and background layer changes are small, but they can break visual regression tests or scripts that assumed the old values. If a snapshot test fails after the update, look there before assuming a bug in your code.

**WebTransport is becoming more practical for real-time apps.** Congestion control hints, prioritized datagrams and per-session stats cover gaps that pushed teams back to WebSockets or WebRTC data channels. Browser support beyond Chromium still decides whether you can rely on it, so keep a fallback.

**The passkey trial is worth a look if sign-in is a conversion problem.** Showing a passkey suggestion without a login form could remove a step from returning-user flows. Because it is an origin trial, treat it as an experiment you can turn off.

## Sources

- [Stable Channel Update for Desktop, December 8, 2026](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop_01009249016.html) (Chrome Releases)
- [Early Stable Update for Desktop, December 9, 2026](https://chromereleases.googleblog.com/2026/12/early-stable-update-for-desktop_01645175185.html) (Chrome Releases)
- [Chrome 159 release notes](https://chromestatus.com/release-notes/159) (Chrome Platform Status)
- [Chrome 159 beta](https://developer.chrome.com/blog/chrome-159-beta) (Chrome for Developers)
