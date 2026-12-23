import type {Metadata} from 'next';
import {OG_IMAGE} from '@/lib/site';
import Link from 'next/link';
import {
  ArrowRight, Braces, Check, Command, FolderGit2, HeartPulse, KeyRound, LayoutPanelLeft, LockKeyhole,
  History, ListTodo, Puzzle, RefreshCw, Search, Sparkles, ScanFace, TerminalSquare, Video, Wrench,
} from 'lucide-react';
import {ClosingCTA,ContentPage} from '@/components/ContentPage';

export const metadata:Metadata={
  title:'Features: Editor, IntelliSense, Git, Terminal & Search',
  description:'Veyra Studio features: Monaco editing, IntelliSense, ESLint, Prettier, built-in Git, a real terminal, Search Everywhere, Live Server and live rooms. Free.',
  alternates:{canonical:'/features'},
  openGraph:{images:[OG_IMAGE],url:'/features',title:'Veyra features: a complete, local-first code editor'},
};

const Item=({children}:{children:React.ReactNode})=><li><Check/><span>{children}</span></li>;

export default function Features(){
  return <ContentPage path="/features" crumb="Features" kicker="FEATURES" title="Everything you need. Nothing in the way."
    intro="Veyra brings the editing power of VS Code, real language intelligence, Git and a terminal into one fast native app that keeps your code on your machine.">

    <div className="stats">
      <div><b>7–11 MB</b><span>Windows, macOS, .deb/.rpm installers</span></div>
      <div><b>80+</b><span>languages highlighted</span></div>
      <div><b>⇧⇧</b><span>Search Everywhere, like Android Studio</span></div>
      <div><b>0</b><span>telemetry or tracking</span></div>
    </div>

    <section className="content-section split">
      <div>
        <span className="kicker">THE EDITOR</span>
        <h2>The editor developers already know.</h2>
        <p>Veyra is built on Monaco, the engine inside VS Code, so editing feels familiar from the first keystroke.</p>
        <ul>
          <Item>Multi-cursor editing, bracket matching, folding, minimap and split view</Item>
          <Item>VS Code-style tabs: drag to reorder, middle-click to close, and smart labels for files with the same name</Item>
          <Item>Command palette, quick open (<kbd>Ctrl</kbd>+<kbd>P</kbd>), go to line and go to symbol</Item>
          <Item>Search and replace across the whole project, with case, word and regex options</Item>
          <Item>Auto save, format on save, and atomic writes that protect every file</Item>
        </ul>
      </div>
      <div className="visual" aria-hidden="true">
        <small>src/server.ts</small>
        <i>import</i> {'{'} createServer {'}'} <i>from</i> <b>&quot;node:http&quot;</b>;<br/><br/>
        <i>const</i> port = Number(process.env.PORT ?? <b>3000</b>);<br/>
        createServer((req, res) =&gt; {'{'}<br/>
        &nbsp;&nbsp;res.end(<b>&quot;Hello from Veyra&quot;</b>);<br/>
        {'}'}).listen(port);
      </div>
    </section>

    <section className="content-section split">
      <div>
        <span className="kicker">NEW IN 0.7</span>
        <h2>Debug Python, the way you do in VS Code.</h2>
        <p>Install the debugger once from <strong>Run and Debug</strong>, click beside a line to set a breakpoint and press <kbd>F5</kbd>.</p>
        <ul>
          <Item><strong>Breakpoints</strong> in the gutter that follow your edits</Item>
          <Item><strong>Step</strong> over, into and out (<kbd>F10</kbd>, <kbd>F11</kbd>), continue and restart</Item>
          <Item><strong>Variables, watch and call stack</strong>, expandable to any depth</Item>
          <Item><strong>Debug Console</strong> to evaluate code while paused</Item>
          <Item><strong>Python IntelliSense</strong> with Pyright</Item>
          <Item><strong>Claude Code</strong> in a side panel: chat beside your code, approve each edit as a diff, sign in with one click (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>C</kbd>). <Link href="/blog/claude-code-in-veyra-studio">How it works</Link></Item>
        </ul>
      </div>
      <div className="visual" aria-hidden="true">
        <small>Run and Debug · Paused on breakpoint</small>
        <i>def</i> total(items):<br/>
        &nbsp;&nbsp;s = <b>0</b><br/>
        <em>● </em>&nbsp;<i>for</i> x <i>in</i> items: s += x<br/><br/>
        <small>Variables</small>
        items = <b>[3, 4, 5]</b><br/>
        s = <b>7</b>
      </div>
    </section>

    <section className="content-section split reverse">
      <div>
        <span className="kicker">NEW IN 0.5</span>
        <h2>Real IntelliSense for web development.</h2>
        <p>Install the same language servers that power VS Code&apos;s most popular web extensions with one click from <Link href="/extensions">Extensions</Link>. They run on your own Node.js and read your project&apos;s config.</p>
        <ul>
          <Item><strong>TypeScript &amp; JavaScript:</strong> errors as you type, auto-imports, hover docs, go to definition, rename across files, quick fixes</Item>
          <Item><strong>ESLint</strong> with your project&apos;s rules and one-click fixes</Item>
          <Item><strong>Prettier</strong> formatting with your project&apos;s config</Item>
          <Item><strong>Tailwind CSS</strong> class completion, previews and colour swatches</Item>
          <Item><strong>Emmet</strong>, <strong>Svelte</strong> and <strong>Vue</strong> support</Item>
        </ul>
      </div>
      <div className="visual" aria-hidden="true">
        <small>Problems · 1</small>
        <i>const</i> count: <b>number</b> = <em>&quot;42&quot;</em>;<br/>
        <em>~~~~~ Type &apos;string&apos; is not assignable to type &apos;number&apos;. ts(2322)</em><br/><br/>
        <small>Quick fix</small>
        ✓ Change to <b>42</b>
      </div>
    </section>

    <section className="content-section">
      <header><span>BUILT IN</span><h2>A complete workspace, out of the box.</h2><p>No setup marathon. Everything below works the moment Veyra opens.</p></header>
      <div className="cards">
        <article className="card"><Video/><h3>Veyra Connect</h3><p>Live rooms for coding together: video, voice, screen sharing, chat with highlighted code, and a shared file everyone can follow or edit. <Link href="/connect">See how it works</Link></p></article>
        <article className="card"><ScanFace/><h3>Veyra FaceSync</h3><p>The camera side of Veyra Connect: a camera check before you join, a ring around whoever speaks, echo-free screen sharing, screenshots and local recordings. <Link href="/facesync">Meet FaceSync</Link></p></article>
        <article className="card"><FolderGit2/><h3>Git you can see</h3><p>Gutter markers, file badges and side-by-side diffs. Stage, commit, amend, switch branches, stash, pull and push in a click, with history at hand.</p></article>
        <article className="card"><TerminalSquare/><h3>A real terminal</h3><p>PowerShell, zsh or bash on a native PTY. Multiple sessions and one-key &quot;run this file&quot;, right beside your code.</p></article>
        <article className="card"><ListTodo/><h3>TODO window</h3><p>Every TODO, FIXME, HACK and BUG comment in your project, grouped by file and filterable by tag. Click one to jump straight to the line.</p></article>
        <article className="card"><RefreshCw/><h3>Live Server</h3><p>Go Live serves your folder and reloads the browser on save, with CSS applied instantly. Built in, and available for VS Code too.</p></article>
        <article className="card"><LayoutPanelLeft/><h3>Calm and smooth</h3><p>The sidebar and panels slide open and closed, and switching views eases in. If your system asks to reduce motion, Veyra stays still.</p></article>
        <article className="card"><Search/><h3>Search Everywhere</h3><p>Tap <kbd>Shift</kbd> twice to search files and actions at once, plus project-wide text search and a command palette for every setting.</p></article>
        <article className="card"><Puzzle/><h3>Extensions</h3><p>Browse Open VSX with real icons and ratings. Every extension opens in its own tab with README, features, changelog and versions.</p></article>
        <article className="card"><HeartPulse/><h3>Self-diagnosing</h3><p>A live health score watches responsiveness, memory, errors, Git and your toolchain, and tells you how to fix each warning.</p></article>
        <article className="card"><History/><h3>Recent Projects &amp; Files</h3><p>Reopen any project from the Welcome page in one click, and press <kbd>Ctrl</kbd>+<kbd>E</kbd> to hop between the files you opened.</p></article>
        <article className="card"><RefreshCw/><h3>Always current</h3><p>Signed automatic updates. When one is ready, the button in the top-right corner lights up: one click, and you're on the new version.</p></article>
        <article className="card"><LockKeyhole/><h3>AI built in, no tracking</h3><p>Claude Code sits beside your code and only sees what you send it. Veyra itself has no telemetry, ever.</p></article>
      </div>
    </section>

    <section className="content-section">
      <header><span>FAST AND NATIVE</span><h2>Light enough to open instantly.</h2><p>Veyra pairs a Rust backend with your system&apos;s own web view instead of bundling a browser. The result is a small download, quick start-up and low memory use.</p></header>
      <div className="cards">
        <Link className="card" href="/download"><LayoutPanelLeft/><h3>Windows, macOS, Linux</h3><p>Native installers for Windows 10/11, macOS on Apple silicon and Intel, and Linux AppImage, .deb and .rpm.</p><span className="card-link">Download <ArrowRight size={14}/></span></Link>
        <Link className="card" href="/docs"><Wrench/><h3>Get productive fast</h3><p>Install, open a folder and turn on language tools in minutes with the getting-started guide.</p><span className="card-link">Read the docs <ArrowRight size={14}/></span></Link>
        <Link className="card" href="/vs-code-alternative"><Sparkles/><h3>Coming from VS Code?</h3><p>See how Veyra compares with VS Code and Cursor, and what feels the same.</p><span className="card-link">Compare <ArrowRight size={14}/></span></Link>
      </div>
    </section>

    <ClosingCTA/>
  </ContentPage>;
}
