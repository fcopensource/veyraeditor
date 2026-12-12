---
title: Salesforce Studio: edit LWC and Apex from any tab
description: A free browser extension for Chrome, Edge, Brave and Firefox that opens your org's LWC, Apex, Aura and Visualforce in seconds and saves with Ctrl+S.
date: 2026-10-16
updated: 2026-12-12
category: Product
readingTime: 7
keywords: Salesforce Studio, Salesforce code editor, edit LWC in browser, Lightning Studio alternative, Apex editor, Salesforce Chrome extension, Salesforce Firefox add-on, Salesforce Edge extension
---

Editing a Lightning web component shouldn't mean setting up a project, authorizing the CLI and waiting for a retrieve. **[Salesforce Studio](/salesforce-studio)** is a free browser extension that opens your org's code in seconds, right where you already are: on a Salesforce tab.

It's for Salesforce developers and admins who want to make a quick change to a component, class or page without setting up a local project.

## Install it

Salesforce Studio is in the [Chrome Web Store](https://chromewebstore.google.com/detail/salesforce-studio/goeclmlgbldldpcdhddkdpkjpohghafn) and [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/salesforce-studio/), so it installs in one click and updates by itself.

| Browser | Install from |
|---|---|
| Google Chrome | [Chrome Web Store](https://chromewebstore.google.com/detail/salesforce-studio/goeclmlgbldldpcdhddkdpkjpohghafn) |
| Microsoft Edge | [Chrome Web Store](https://chromewebstore.google.com/detail/salesforce-studio/goeclmlgbldldpcdhddkdpkjpohghafn) (click *Allow extensions from other stores* the first time) |
| Brave, Vivaldi | [Chrome Web Store](https://chromewebstore.google.com/detail/salesforce-studio/goeclmlgbldldpcdhddkdpkjpohghafn) |
| Mozilla Firefox | [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/salesforce-studio/) |

1. Open the store page for your browser.
2. Click **Add to Chrome** or **Add to Firefox**.
3. Open any Salesforce tab and click the **Salesforce Studio** icon. Pin it to the toolbar to keep it handy.

Both stores review extensions before they're published, and new versions arrive by themselves, so you always have the latest fixes.

## One click from any Salesforce tab

Sign in to Salesforce as usual. Then, on any Lightning, Setup, Classic or Visualforce page, click the **Salesforce Studio** icon. Studio opens in its own window, like a desktop app, connected to that org. It works in production and sandboxes, and it uses the sign-in you already have: no OAuth app, no Consumer Key, no CLI.

Like Lightning Studio and Salesforce Inspector, it reads that org's session from your browser and calls the API only on the org's own `my.salesforce.com` address. The session is never stored, and signing out of Salesforce disconnects Studio.

Working in two orgs? Each one gets its own window. Click the icon again and that org's window comes to the front.

## Everything in your org, in seconds

Instead of one slow, queued retrieval of the whole org, Studio runs parallel Tooling API queries and loads every component at once. The explorer follows the order Salesforce developers already know, with a count on each folder:

- Lightning Web Components
- Aura Components
- Apex Classes and Apex Triggers
- Visualforce Pages and Visualforce Components
- Lightning Message Channels

Because everything is loaded, you can search the whole org instantly. File-type icons tell HTML, CSS, JavaScript, XML and Apex apart at a glance, and only your org's own code is shown, not managed packages.

## Ctrl+S saves to the org

Studio's editor is Monaco, the editor behind VS Code, with LWC typings, Salesforce snippets, Apex keywords and formatting. Press <kbd>Ctrl</kbd>+<kbd>S</kbd> (<kbd>⌘</kbd>+<kbd>S</kbd> on a Mac) and the open component is saved straight to your org:

- **Lightning web components, Aura and Visualforce** save in place with the Tooling API in about a second, and never run Apex tests.
- **Apex** deploys directly. In a sandbox no tests run. In production, Salesforce runs your local Apex tests for any Apex change, as it does for every tool.
- If Salesforce rejects a change, for example with an LWC compile error, the message appears in red in the console and your edit stays in the editor.

Two other shortcuts worth learning: <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> formats the document, and <kbd>Ctrl</kbd>+<kbd>Space</kbd> shows suggestions.

## Review before you deploy

When you want more control, **Review changes** gives you a slower, safer path:

1. It shows a diff of everything you edited.
2. You can validate first and choose the Apex test level.
3. It checks whether someone changed the component in the org since you opened it.
4. In production, it asks you to type the org name before deploying.

You can deploy several components together from the same screen.

## Create components without boilerplate

**New** opens a short form for each type. A Lightning Web Component asks for its name, master label, whether it's exposed, optional CSS and SVG files, and its targets, such as App Page, Record Page or Flow Screen. Triggers ask for their object and events. Every form offers the API versions your org supports. **Deploy** creates the files and their metadata and saves them to the org in one step.

## Small things that add up

- A menu on every component: **Download as ZIP** with a `package.xml`, ready to deploy anywhere; **Copy name**; **Delete from org**, which asks first.
- **Quick Open** with <kbd>Ctrl</kbd>+<kbd>P</kbd> to jump to any file.
- A resizable explorer, and font size, word wrap and minimap in Settings.
- Drafts are kept in your browser, so closing a tab never loses work.

## If your org blocks browser sessions

Some orgs don't allow the browser session to be used for the API. In that case, open **Settings** in Studio and connect with your own OAuth app (authorization code with PKCE) instead.

## Moving from the zip version

Before the store listings, Salesforce Studio was installed from a zip with Developer mode. If you loaded it that way:

1. Open `chrome://extensions` (or `edge://extensions`) and **Remove** the old unpacked version, so you don't have two.
2. Install it from the store.

Your settings are per browser profile, so set your preferences again the first time you open it.

Can't use browser stores at work? Every release, including a Firefox build, is still on [GitHub](https://github.com/fcopensource/salesforce-studio-releases/releases), to load with Developer mode.

## Private by design

Salesforce Studio has no server, no account and no analytics. It talks only to your own Salesforce org, and to an AI service only if you set one up yourself. Your code, data and credentials never reach us. The [privacy policy](/salesforce-studio/privacy) has the details.

## Get it

Salesforce Studio is free for personal and business work. Add it from the [Chrome Web Store](https://chromewebstore.google.com/detail/salesforce-studio/goeclmlgbldldpcdhddkdpkjpohghafn) or [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/salesforce-studio/), or see screenshots on the [Salesforce Studio page](/salesforce-studio). New to LWC? Try [creating your first Lightning web component](/blog/create-your-first-lwc).

It's part of the Veyra family, alongside the [Veyra Studio](/download) code editor, [Veyra Live Server](/live-server) and [Veyra Port Manager](/port-manager).

*Salesforce Studio is an independent product and is not affiliated with or endorsed by Salesforce, Inc. Salesforce, Lightning and Visualforce are trademarks of Salesforce, Inc.*
