# Changelog

The section for each version becomes its GitHub release notes and the "What's new" text in the
in-app update prompt. Headings must be `## <version>`.

## 0.14.2

**Veyra Connect fixes**
- No more echo when someone shares their screen. Screen sharing sent the computer's sound too, and that includes everyone else's voices from its speakers, so they came back into the call again and again. Screen sharing is now picture only
- Recordings no longer have every voice twice
- In chat, messages from people who were already in the room when you joined show their name, not a code like u101-abc123

## 0.14.1

**Veyra Connect: live rooms for coders** (View → Veyra Connect, or the camera button on the right)
- Start a room and share its code or invite link; anyone signed in to Veyra can join from the app, and invite links open Veyra straight into the room
- Video and voice, with a camera and microphone check before you join, and a ring around whoever is speaking
- Share your screen; anyone can take a screenshot of it or watch it full screen
- Chat with Markdown and highlighted code. Right-click code and choose Send to Veyra Connect Chat. People who join late see what was already said
- Live code: share the file you have open and everyone sees it change as you type, with named cursors. The host can let guests edit too
- Raise your hand, and record the meeting (everyone is told) to your Videos/Veyra Connect folder
- Host controls: lock the room, mute or remove someone, let guests edit, or end the room for everyone

**Zen mode**
- Ctrl+K Z (⌘K Z on a Mac), or View → Zen Mode: everything but your code steps aside. Press Esc twice, or click Exit Zen mode, and your side bar and panels come back as they were

**Zoom the editor**
- Ctrl/⌘ + = and Ctrl/⌘ + - make the code bigger or smaller, with the line height to match; Ctrl/⌘ + 0 resets it

**Markdown preview**
- Ctrl+Shift+V (⇧⌘V) opens a live preview beside any Markdown file. It updates as you type, and links to other files open them in Veyra

**Tidy files on save** (Settings → Files)
- Trim trailing whitespace on save, and Insert final newline on save. Both are off until you turn them on; Markdown keeps its two-space line breaks, and one Undo takes the clean-up back

**Menu items that now work**
- Reopen Closed Editor (Ctrl/⌘+Shift+T), Toggle Panel (Ctrl/⌘+J), Clear Terminal and Run → Start Debugging were in the menus but did nothing. They work now, and Windows and Linux have them in the title-bar menu too

**Mac**
- The .dmg downloads are notarized and stapled by Apple too, not only the app inside them

**Security**
- Updated DOMPurify, which cleans the HTML in the Markdown preview, for a newly reported advisory
- The Emmet language server Veyra installs now gets a patched tar, for newly reported advisories

## 0.13.0

**Zen mode**
- Ctrl+K Z (⌘K Z on a Mac), or View → Zen Mode: everything but your code steps aside. Press Esc twice, or click Exit Zen mode, and your side bar and panels come back as they were

**Zoom the editor**
- Ctrl/⌘ + = and Ctrl/⌘ + - make the code bigger or smaller, with the line height to match; Ctrl/⌘ + 0 resets it

**Markdown preview**
- Ctrl+Shift+V (⇧⌘V) opens a live preview beside any Markdown file. It updates as you type, and links to other files open them in Veyra

**Tidy files on save** (Settings → Files)
- Trim trailing whitespace on save, and Insert final newline on save. Both are off until you turn them on; Markdown keeps its two-space line breaks, and one Undo takes the clean-up back

**Menu items that now work**
- Reopen Closed Editor (Ctrl/⌘+Shift+T), Toggle Panel (Ctrl/⌘+J), Clear Terminal and Run → Start Debugging were in the menus but did nothing. They work now, and Windows and Linux have them in the title-bar menu too

**Mac**
- The .dmg downloads are notarized and stapled by Apple too, not only the app inside them

## 0.12.2

**Mac**
- The macOS .dmg downloads are now notarized and stapled by Apple too, not only the app inside them, so they pass every Gatekeeper check, even offline

**Updates**
- Your Mac, Windows or Linux copy of Veyra updates itself to this version: if it asks, choose Update and Veyra restarts on the new version

## 0.12.1

**Claude Code, in a panel beside your code (optional)**
- Open it with the sparkle on the right edge or Ctrl+Alt+C (⌥⌘C on a Mac). Chat with Anthropic's Claude Code about your project, with answers streaming in as Claude writes
- Sign in with Claude in one click: your browser opens Claude's own sign-in page, and the panel unlocks by itself. Veyra never sees your sign-in
- Select code and ask about it, or right-click → Fix with Claude to send the errors the editor shows
- Nothing changes without your OK: every edit is shown as a diff and every command before it runs, with Allow and Deny. Choose Ask before edits, Edit automatically or Plan only
- Files Claude edits reload in the editor, and each project keeps its conversations so you can pick them up later
- It's off until you open it and uses your own Claude account. Veyra itself still has no AI of its own and no tracking: nothing is sent anywhere unless you send Claude a message

**Six of Veyra's extensions are now built in**
- Error Lens, Auto Rename Tag, Path IntelliSense, npm IntelliSense, Todo Tree and Git Graph run natively, need nothing installed and can be switched off in Extensions

**A cinematic launch screen**
- The hummingbird sweeps in under drifting stars, lands, and "Veyra Studio" types itself out while a real progress bar fills

**Signed and notarized for Mac**
- The macOS downloads are signed with an Apple Developer ID and notarized by Apple, so Veyra opens without the "unidentified developer" warning

**Fixes**
- Error Lens messages no longer overlap the next line
- Search Everywhere highlights matches without spacing out the text
- Security updates for the networking and URL libraries Veyra uses

## 0.11.0

**A new launch screen**
- Veyra now opens with a hummingbird hovering under a night sky while "Veyra Studio" types itself out, in the colours of veyraeditor.com
- A friendlier Welcome page that greets you by the time of day

**Work faster, Android Studio style**
- Recent Projects on the Welcome page: reopen any project in one click, no folder dialog
- Search Everywhere: tap Shift twice to search files and actions in one place
- Recent Files: Ctrl/⌘+E jumps between the files you opened in this project
- A new TODO window in the bottom panel lists every TODO, FIXME and HACK comment in your project, grouped by file. Click one to jump to it

**Veyra is now a pure code editor**
- All AI features have been removed: the Veyra AI panel and button, Ctrl/⌘+L, Ctrl/⌘+K and "Edit selection with AI". Your code never leaves your computer
- Signing in to your Veyra account still works

**Support Veyra**
- Veyra stays free, with no ads and no tracking. A new ♡ Support button lets you back the project if you'd like to (payment options are coming soon)

## 0.10.0

**A new look, inspired by Android Studio**
- A new dark theme with rounded "island" panels, softer colours and the JetBrains Mono font in the editor
- One title bar on Windows and Linux: the menu sits behind ☰, and the window buttons are built in, so there are no more stacked bars
- The top bar shows your project with its own colour, plus the current branch and the Run and Debug buttons
- A launch screen while Veyra starts, and a calmer first screen: only the Welcome page until you open a project

**Files and folders**
- New flat file and folder icons: folders are coloured by what they hold (source, tests, assets, build output, settings), and files show their language at a glance
- A cleaner project tree with a rounded selection, a Structure panel and a file path above the editor

**Git**
- One clear colour scheme everywhere: blue for modified, green for added, red for deleted and violet for renamed
- The commit graph shows HEAD, local branches, remote branches and tags as separate labels

**Veyra AI**
- A new, simpler Veyra AI logo
- A redesigned AI panel: it greets you by name, offers quick starters, shows code in replies as cards with a Copy button, and has a single message box with Ask/Edit, attachments and Send
- Veyra AI now starts closed. Open it with the ✦ button or Ctrl/⌘+L

**Security**
- Updated components with security fixes, including the web content sanitiser, the TLS libraries and the updater

## 0.9.4

**Live Server**
- Videos and audio on your pages now seek smoothly: Live Server supports byte-range requests and streams large files instead of loading them into memory
- Veyra Live Server for VS Code is on the Visual Studio Marketplace: search for **Veyra Live Server** in VS Code, or open it from its page in Veyra's Extensions view. Version 1.3.0 adds a quick menu (Open in Browser, Copy Address, Restart, Stop), restarts when you change its settings, and seeks media smoothly

## 0.9.3

**Important fix** ([#2](https://github.com/fcopensource/veyraeditor/issues/2))
- Typing in a sidebar text box (Extensions search, Search, the commit message, Settings) no longer acts on the file selected in the Explorer. Before, **Backspace or Delete could move that file to the Trash / Recycle Bin**, and Ctrl/⌘+A, C, X, V or D selected, copied, pasted or duplicated files instead of editing your text. File shortcuts now work only in the file tree
- macOS: moving files to the Trash no longer asks for permission to control Finder (it showed "Not authorised to send Apple events to Finder")

If a file went missing while you were typing in Veyra, look in your Trash / Recycle Bin. You can restore it from there.

## 0.9.2

**Fixes**
- **Sign in** in the top-right corner opens veyraeditor.com in your browser again. Links that open your browser (Live Server pages, extension homepages, "Create an account") work again too
- Updates appear in one place only: the top-right button turns into **Update** when a new version is ready. The separate update pop-up is gone. Help → Check for Updates still tells you whether you're up to date

## 0.9.1

**Smoother workbench**
- The sidebar slides open and closed instead of popping in and out (Ctrl/⌘+B or the sidebar button)
- Switching between Explorer, Search, Source Control, Run and Debug and the other side panels eases the new panel in
- The Veyra AI panel slides in and out, and keeps your conversation while closed
- Gentler hover and press feedback on the left icons and toolbar buttons
- If your system is set to reduce motion, Veyra stays still

**A new look for Veyra AI**
- Veyra AI has its own 3D logo: a faceted gem in Veyra's colours. It floats in the AI panel, turns while Veyra AI is thinking, and tilts when you hover the Veyra AI button

**Fixes**
- The AI panel's welcome screen no longer opens scrolled down, hiding its top

## 0.9.0

**Veyra AI only**
- Veyra AI is now the only AI in Veyra: no providers, models or API keys to set up. Sign in with your free Veyra account and start asking
- Every account includes **10 free Veyra AI requests**. The AI panel shows how many you have left; a request that fails doesn't count
- Ask, Explain and Edit with AI (Ctrl/⌘+K, always shown as a diff you review) work as before
- AI suggestions while typing are removed, so free requests are only used when you send a message. Regular autocomplete and IntelliSense are unchanged

**macOS: no more Keychain popups**
- Veyra no longer uses the Keychain, so "Veyra Studio wants to use your confidential information stored in Veyra Studio AI" doesn't appear any more. Your Veyra sign-in is kept in a private file in Veyra's app folder. After updating, sign in to Veyra AI once more

**Veyra Live Server for VS Code**
- Now published on the Visual Studio Marketplace as `flightcoders.live-server` (version 1.1.1)

## 0.8.1

**Veyra Live Server**
- Live Server is now **Veyra Live Server**, with its own icon in Extensions and its own page at veyraeditor.com/live-server
- Its extension page shows Veyra Live Server's own guide
- The VS Code edition is updated to 1.1.0 with the new icon: download `veyra-live-server-1.1.0.vsix` below

**Fixes**
- Extension action buttons no longer wrap onto two lines in a narrow sidebar

## 0.8.0

**Live Server, built in**
- Click **Go Live** in the status bar to serve your folder at `http://127.0.0.1:5500` and open it in your browser
- Save a file and the browser reloads; save a stylesheet and the new CSS applies without a reload
- Right-click an HTML file and choose **Open with Live Server**, or press Alt+L Alt+O (Alt+L Alt+C stops it)
- Nothing to install and no Node.js needed. The server only accepts connections from your own computer and never serves files outside your folder
- The "Live Server" and "Live Preview" VS Code extensions now point to the built-in Live Server

**Veyra Live Server for VS Code**
- The same Live Server is now a VS Code extension, so your project behaves the same in both editors. Download `veyra-live-server-1.0.0.vsix` below and choose **Install from VSIX** in VS Code

## 0.7.0

**Debugger (Python)**
- Run and Debug, like VS Code: click beside a line number (or press F9) to set a breakpoint and press F5
- Step over, into and out (F10, F11, Shift+F11), continue, restart and stop
- Variables, watch expressions and the call stack, plus a Debug Console to evaluate code while paused
- Breakpoints follow your edits and are remembered per project; your project's `.venv` is used automatically

**Python IntelliSense**
- Install **Python (Pyright)** from Extensions for errors as you type, completions, hover and go to definition

**Claude Code**
- Anthropic's Claude Code installs with its official installer and opens in your project's terminal with one click (Extensions → Claude Code)
- The "Python Debugger" and "Claude Code" VS Code extensions now install Veyra's built-in versions instead of showing an error

**Fixes**
- Extension pages are no longer partly covered by the editor's minimap

## 0.6.2

**Fixes**
- **Windows:** opening a folder no longer pops up terminal windows again and again. Git, GitHub and health checks now run silently in the background

**Veyra AI**
- Veyra AI can now be answered by OpenAI, Claude or any OpenAI-compatible provider, chosen on the server; it always appears as "Veyra AI" in the app

## 0.6.1

**Security & privacy** (from an independent audit)
- A strict Content Security Policy now protects the app: no inline or remote scripts, and network access from the interface only to the extension marketplace
- AI workspace context never includes secrets: `.env` files, SSH keys, certificates, credential files, anything your `.gitignore` excludes, or files containing API keys or tokens
- Attaching a file that looks like it contains secrets to a cloud AI now asks you to confirm before anything is sent
- Language tools install without running any package install scripts, and a vulnerable dependency in the Emmet tool (node-tar) is replaced with a patched version
- Every release now passes automated tests, builds and dependency audits before it is built

**Fixes**
- Find & Replace with regular expressions: `$1` followed by text (for example `$1px`) now keeps the matched group, like VS Code

## 0.6.0

**Extensions, redesigned**
- Real icons for every extension, with verified publishers, download counts and star ratings in a VS Code-style list
- Click any extension to open its page in a tab: README, features, changelog and every version, with Install, Uninstall, Disable, Reinstall, Update, Set Colour Theme and Install another version
- Each page says upfront whether the extension works in Veyra today
- The built-in web tools (TypeScript, ESLint, Prettier, Tailwind, Emmet, Svelte, Vue) have their own pages with status, restart and reinstall

**Veyra AI**
- New default AI provider: sign in with your free Veyra account and start chatting, with no API key needed
- See how many requests you have left today; sign out at any time

**Title bar**
- A new button in the top-right corner: Sign in, your name once signed in, and a glowing Update button when a new version is ready

## 0.5.1

**Fixes**
- **macOS and Linux:** installing language tools no longer fails with "env: node: No such file or directory". Veyra now reads your login shell's PATH (like VS Code), so Node.js from Homebrew, nvm, Volta, fnm or asdf is found even when Veyra is opened from the Dock or an app menu
- Tabs with the same file name now show just enough of the folder path to tell them apart (for example `app/src` and `lib/src`)

## 0.5.0

**Web development tools, one click to install** (Extensions → Discover → Web development)
- **TypeScript & JavaScript (Node.js):** full IntelliSense from your project's tsconfig and node_modules: real errors as you type, auto-imports, hover docs, go to definition, rename across files, quick fixes and organize imports
- **ESLint:** your project's lint rules as you type, with quick fixes
- **Prettier:** format with your project's Prettier and config; new **Format on save** setting
- **Tailwind CSS IntelliSense:** class completion, CSS previews on hover, colour swatches and linting
- **Emmet:** expand abbreviations like `ul>li*3` in HTML, JSX and CSS
- **Svelte** and **Vue (beta):** language support for components; `.vue` and `.svelte` files now open as their own languages

**Editor tabs, VS Code style**
- Slim tab strip with a thin accent line on the active tab; close buttons appear on hover, and unsaved files show a dot
- Many open files no longer show a chunky scrollbar: a thin overlay scrollbar appears on hover, the mouse wheel scrolls tabs sideways, and edge shadows show hidden tabs
- Middle-click to close, drag to reorder, and a right-click menu: Close Others, Close to the Right, Close Saved, Close All, Copy Path, Reveal in Explorer
- Files with the same name show their folder next to the name

**Extensions**
- The Open VSX marketplace now searches every category
- Popular VS Code web extensions (ESLint, Prettier, Tailwind CSS, Volar, Svelte) are marked **Built into Veyra** and install Veyra's built-in equivalent
- Extensions that need the VS Code extension host now explain that clearly instead of failing with a generic error

**Under the hood**
- A Language Server Protocol bridge, the same technology VS Code uses, ready for Rust, Go and C++ next
- Go to definition and references open the target file in a tab; renames and quick fixes that touch other files open them so the changes can be saved
- Tools need Node.js 18 or newer and are installed into Veyra's own app folder, never into your project

## 0.4.2

**Autocomplete everywhere**
- AI inline completions: grey ghost-text suggestions as you type, press Tab to accept. Uses the model chosen in AI Studio; on by default for local models (Ollama), and can be enabled for cloud models in Settings
- Python, Rust, Go, Java, C/C++, C#, PHP, Ruby, Kotlin, Swift, shell and SQL now suggest keywords, snippets (`def`, `fn main`, `iferr`, `sout`...) and words from your open files
- JavaScript and TypeScript IntelliSense now understands your whole project: imports, types and go-to-definition work across files that are not open
- Suggestions while typing in strings, snippet previews, parameter hints and Tab completion

## 0.4.1

**Smarter command palette**
- Fuzzy matching for files and commands, with matched letters highlighted
- Navigate with ↑/↓ and Enter; recently opened files and recently used commands come first
- Prefixes like VS Code: `>` commands, `:` go to line, `@` symbols in the editor, `?` help
- New commands: toggle sidebar, minimap, word wrap and theme, new terminal, go to line or symbol, source control, health monitor, close folder

**Search & replace across files**
- Match case, whole word and regular expressions
- Include and exclude files with globs such as `src/**/*.ts` or `*.test.ts`
- Results grouped by file with highlighted matches; collapse or dismiss files
- Replace in one file or across the whole workspace; `$1` groups work in regex mode
- Ctrl/⌘+Shift+F searches for the selected text

**Searchable settings**
- Font family, line height and ligatures, tab size and spaces, line numbers, whitespace, rulers, cursor style and animation, bracket guides, sticky scroll and Git change markers
- Auto save after a delay, or when you switch files or windows
- Terminal font size, and terminals follow the light theme

**Platform polish**
- macOS builds are now signed ad-hoc: open the app the first time with right-click → Open instead of seeing "damaged"
- Windows: "Reveal in File Explorer", terminals named after your shell (PowerShell), and Run Active File uses `python` with PowerShell quoting
- Shortcut labels show Ctrl on Windows and Linux, ⌘ on macOS
- Run Active File also supports `.ps1` and `.go`

## 0.4.0

- Installers for Windows, macOS (Apple silicon and Intel) and Linux, with signed automatic updates
- Git: gutter markers, explorer badges, side-by-side diffs, branches, sync, stash, amend and file history
- Health monitor with a live score and fix hints
- AI Studio: Anthropic, Gemini, Groq, Mistral, DeepSeek, xAI and Together, with API keys stored in the OS keychain
