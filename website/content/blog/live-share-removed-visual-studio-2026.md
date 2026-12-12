---
title: Live Share is gone from Visual Studio 2026: what to use for pair programming now
description: Visual Studio 2026 version 18.12 removed Live Share, and the VS Code extension is in maintenance mode. What changed, what still works, and your options.
date: 2026-12-12
category: Tech News
readingTime: 6
keywords: Live Share removed Visual Studio, Visual Studio 2026 Live Share, Live Share maintenance mode, Live Share alternative, pair programming Visual Studio, VS Code Live Share, Live Share audio deprecated, collaborative coding tools
---

If you opened Visual Studio after the November 2026 update and couldn't find the **Live Share** button, it isn't a setting you missed. Microsoft removed Live Share from Visual Studio with **Visual Studio 2026 version 18.12**, and the VS Code extension is now in **maintenance mode**. Here is what changed, what still works, and how teams can keep pair programming.

## What Microsoft changed

Microsoft's Live Share documentation now says it plainly: "Live Share is deprecated in Visual Studio 2026. Visual Studio 2026 (version 18.12) no longer includes Live Share." The platform support page adds that Live Share "was removed from Visual Studio with the November 2026 (18.12) release", and its Visual Studio tables are now marked as historical.

For VS Code, the extension still exists, but the maintenance mode page says: "Live Share is in maintenance mode, with no new features planned." No end date is given, so it keeps working for now. It just won't grow.

This is the end of a longer story. Live Share's voice calls came from a separate add-on, **Live Share Audio**. Its Marketplace page has said since **16 March 2023**: "This extension is deprecated." So for more than three years, Live Share has been about shared editing, not talking.

## What still works today

If your team relies on Live Share, here is the current state:

- **VS Code:** the Live Share extension still installs and works. You sign in with a GitHub account or a Microsoft account (personal, work or school). You can co-edit, co-debug, share terminals (read-only or fully collaborative) and share local servers and ports.
- **Joining from a browser:** guests can still join a session from the web, in a full VS Code editor in the browser.
- **Visual Studio 2026 (18.12 and later):** Live Share is gone. Earlier Visual Studio versions that still have it are, in Microsoft's word, historical.
- **Audio and video:** neither is part of Live Share. Audio was deprecated in 2023, and Live Share never had camera video.

## What Microsoft suggests instead

The maintenance mode page points teams to three Microsoft tools:

1. **Teams screen sharing**, to talk and show your screen.
2. **Git and GitHub pull requests**, to review changes asynchronously.
3. **GitHub Codespaces**, for a shared, cloud-hosted development environment.

All three are solid, but together they split one activity across several apps. You talk in Teams, review in the browser, and edit somewhere else. For a quick "can you look at this with me?", that's a lot of switching.

## The options, honestly compared

### Keep using Live Share in VS Code

**Good for:** teams already on VS Code who need **shared debugging**, terminals or a whole project shared at once. Nothing else does co-debugging as fully.

**Keep in mind:** no new features are coming, and there is no voice or video. Most teams pair it with a separate call.

### Teams, Zoom or Meet plus screen sharing

**Good for:** quick walkthroughs where one person drives.

**Keep in mind:** only the person sharing can type. Everyone else says "scroll up a bit" and "no, the other function". Screen sharing a code editor also blurs small text on slow connections.

### Zed channels

**Good for:** teams willing to switch editors. Zed's built-in channels give you shared projects, voice and screen sharing.

**Keep in mind:** Zed has voice, but no camera video. Moving a team to a new editor is a bigger change than adding a tool.

### JetBrains Code With Me

**Good for:** IntelliJ-based teams. It had audio and video calls built in.

**Keep in mind:** JetBrains announced in March 2026 that it is sunsetting Code With Me, so check its timeline before you build a workflow on it.

### Veyra Connect

**Good for:** code reviews, pair programming, teaching and stand-ups where you want to **see and hear each other and edit the same file**, in one window.

[Veyra Connect](/connect) is built into Veyra Studio, a free, lightweight code editor. A room gives you:

- camera video with a check before you join, and a ring around whoever speaks ([Veyra FaceSync](/facesync))
- voice with echo cancellation and noise suppression
- screen sharing up to 1080p, picture only, so there is no echo
- live code: share the open file, with a named cursor for each person, and the host can let guests edit
- chat with highlighted code, raised hands, and recordings saved on your own computer
- up to 50 people per room, with host controls to lock, mute, remove and end

**Keep in mind:** Veyra Connect shares the file you choose, not the whole project, and it has no shared debugging or terminals. It runs in Veyra Studio on Windows and macOS. On Linux, video depends on your system's WebKitGTK media support. Connections are encrypted, but not end-to-end.

## How to choose

Ask what your sessions actually look like:

| If your sessions are mostly… | A good fit |
|---|---|
| Debugging a large solution together | Live Share in VS Code, while it lasts |
| One person presenting, others watching | Your usual video call |
| Reviewing and editing code while talking face to face | Veyra Connect |
| Asynchronous review | GitHub pull requests |
| Whole-team move to a collaborative editor | Zed (voice) or Veyra (video) |

Many teams will end up with two tools: pull requests for asynchronous review, and one live tool for the moments when talking is faster than typing.

## Moving a pairing session off Live Share

If you want to try Veyra Connect next to your current setup, it takes about five minutes:

1. Install [Veyra Studio](/download). It's 7–11 MB and opens your existing project folders, so there is nothing to import.
2. Sign in with a free Veyra account. Everyone in a room needs one, so there are no anonymous guests.
3. Click the camera button on the right edge and choose **Start room**.
4. Send the room code or invite link to your teammate.
5. Share the file you're working on, tick **Everyone can edit**, and talk it through.

Keep Visual Studio installed for building and debugging your .NET projects. Veyra is a code editor, not a full IDE, and the two work side by side on the same folder.

For a full side-by-side table, see our [Live Share alternative comparison](/live-share-alternative).

## Sources

- [Visual Studio Live Share documentation (Microsoft Learn)](https://learn.microsoft.com/en-us/visualstudio/liveshare/)
- [Live Share maintenance mode (Microsoft Learn)](https://learn.microsoft.com/en-us/visualstudio/liveshare/maintenance-mode)
- [Live Share platform support (Microsoft Learn)](https://learn.microsoft.com/en-us/visualstudio/liveshare/reference/platform-support)
- [Live Share security (Microsoft Learn)](https://learn.microsoft.com/en-us/visualstudio/liveshare/reference/security)
- [Live Share Audio, deprecated (Visual Studio Marketplace)](https://marketplace.visualstudio.com/items?itemName=MS-vsliveshare.vsliveshare-audio)
- [Zed channels documentation](https://zed.dev/docs/collaboration/channels)
- [Sunsetting Code With Me (JetBrains blog, March 2026)](https://blog.jetbrains.com/platform/2026/03/sunsetting-code-with-me/)
- [Code With Me: audio and video calls (JetBrains blog, 2021)](https://blog.jetbrains.com/blog/2021/02/16/code-with-me-beta-support-for-audio-and-video-calls/)
