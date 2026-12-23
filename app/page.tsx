import Image from "next/image";
import Link from "next/link";
import {
  Apple, ArrowRight, Braces, Check, Command, FolderGit2, Github, HeartPulse, KeyRound,
  ListTodo, LockKeyhole, Monitor, Store, Search, Wrench, RefreshCw, Sparkles, Star, Terminal, TerminalSquare, Video, Zap,
} from "lucide-react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { CodeUniverse } from "@/components/CodeUniverse";
import { HeroSpotlight } from "@/components/HeroSpotlight";
import { LiveIDE } from "@/components/LiveIDE";
import { DownloadCTA } from "@/components/DownloadCTA";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ScrollBird } from "@/components/ScrollBird";
import { PlatformMarquee } from "@/components/PlatformMarquee";
import "./flightcoders/flightcoders.css";
import { installerSizes, latestRelease } from "@/lib/releases";
import type { Metadata } from "next";
import { DESCRIPTION, FAQ, GITHUB_URL, MS_STORE_URL, PRODUCT_NAME, TAGLINE } from "@/lib/site";
import "./where-we-ship.css";
import "./star-band.css";
import { allPosts, formatDate } from "@/lib/blog";
import { getLiveProducts } from "@/lib/catalog";
import { APPS } from "@/lib/products";
import { SHOW_INSTALLS_FROM, SHOW_STARS_FROM, compact, extensionName, githubStars, installsLabel, roundedDown, stats } from "@/lib/stats";

export const revalidate = 300;
// A page's openGraph replaces the layout's, so the home page repeats the title and description for link previews.
export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { type: "website", siteName: PRODUCT_NAME, url: "/", title: `Veyra: ${TAGLINE}`, description: DESCRIPTION, locale: "en_US" } };

const features = [
  { icon: Braces, title: "A serious editor", copy: "Monaco at the core: IntelliSense, multi-cursor editing, a built-in Python debugger and 80+ languages, wrapped in a native, lightweight shell." },
  { icon: FolderGit2, title: "Git you can see", copy: "Live gutter markers, file-tree badges and side-by-side diffs. Stage, commit, amend, switch branches, stash and sync in a click." },
  { icon: TerminalSquare, title: "A real terminal", copy: "PowerShell, zsh or bash on a native PTY, with multiple sessions and one-key \"run this file\", right beside your code." },
  { icon: Search, title: "Search Everywhere", copy: "Tap Shift twice to find any file or action. Ctrl+E jumps back to recent files, and Recent Projects reopen in one click." },
  { icon: Wrench, title: "Real IntelliSense", copy: "One-click TypeScript, ESLint, Prettier, Tailwind, Emmet, Svelte, Vue and Python: the language servers behind VS Code's favourite extensions." },
  { icon: ListTodo, title: "A TODO window", copy: "Every TODO, FIXME and HACK comment in your project, grouped by file and colour-coded. Click one to jump straight to it." },
  { icon: HeartPulse, title: "Self-diagnosing", copy: "A live health score watches responsiveness, memory, errors, Git and your toolchain, with a fix for every warning." },
  { icon: RefreshCw, title: "Always current", copy: "Signed automatic updates on every platform. A new version is one click away and never interrupts unsaved work." },
  { icon: Sparkles, title: "AI built in", copy: "Claude Code in a panel beside your code. Ask about any selection, Fix with Claude for errors, and approve every edit as a diff. No telemetry, no tracking." },
];
const connectHighlights = ["Video & voice", "Screen sharing", "Live code", "Chat", "Host controls", "Recordings"];

export default async function Home() {
  const [release, { extensions: EXTENSIONS }, stars] = await Promise.all([latestRelease(), getLiveProducts(), githubStars()]);
  const version = release?.version ? `v${release.version}` : "preview";
  const sizes = installerSizes(release);
  const numbers = await stats();
  const downloads = roundedDown(numbers.total);
  return (
    <>
      <Nav />
      <ScrollBird />
      <ScrollReveal />
      <main className="landing">
        <section className="hero hero-universe">
          <CodeUniverse />
          <div className="hero-vignette" />
          <HeroSpotlight />
          <div className="hero-copy">
            <a className="eyebrow" href="https://github.com/fcopensource/veyraeditor/releases/latest">
              <i />
              {version.toUpperCase()} · NOW ON WINDOWS, MACOS & LINUX
              <ArrowRight size={12} />
            </a>
            <h1 className="hero-title">
              <span className="hero-word" style={{ "--i": 0 } as React.CSSProperties}>The</span>{" "}
              <span className="hero-word" style={{ "--i": 1 } as React.CSSProperties}>lightweight</span>
              <br />
              <em className="hero-word" style={{ "--i": 2 } as React.CSSProperties}>AI code editor.</em>
            </h1>
            <p>
              Veyra feels like VS Code (the same Monaco editor, the same shortcuts) but it&apos;s a native
              Rust app with no bundled browser, so it&apos;s light on memory and quick to open. Claude Code AI,
              Git, a real terminal and fast search are all built in, with no tracking.
            </p>
            <div className="hero-actions">
              <DownloadCTA />
              <a className="secondary" href="https://github.com/fcopensource/veyraeditor">
                <Github size={17} />
                Star on GitHub
              </a>
            </div>
            <ul className="hero-proof" aria-label="Veyra at a glance">
              <li><b>{sizes.min && sizes.max ? (sizes.min === sizes.max ? sizes.min : `${sizes.min}–${sizes.max}`) : "~10"}<small> MB</small></b><span>installer</span></li>
              {downloads >= SHOW_INSTALLS_FROM && <li className="hero-downloads"><b>{compact(downloads)}+</b><span>downloads</span></li>}
              <li><b>AI</b><span>Claude Code built in</span></li>
              <li><b>Free</b><span>& open source</span></li>
            </ul>
          </div>
          {/* What the editor beside the headline gives you, floating around it (wide screens only). */}
          <div className="hero-chips" aria-hidden="true">
            <span className="chip-a"><Search size={14} /><b>Search Everywhere</b><kbd>⇧⇧</kbd></span>
            <span className="chip-b"><FolderGit2 size={14} /><b>Git you can see</b></span>
            <span className="chip-c"><TerminalSquare size={14} /><b>A real terminal</b></span>
            <span className="chip-d"><Sparkles size={14} /><b>Claude Code AI</b></span>
          </div>
          <a className="scroll-cue" href="#showcase" aria-label="Scroll to explore"><span /></a>
        </section>

        <PlatformMarquee />

        <section className="what-is" data-reveal aria-labelledby="what-is-veyra">
          <span>// WHAT IS VEYRA?</span>
          <h2 id="what-is-veyra">A free, lightweight AI code editor and VS Code alternative.</h2>
          <p>
            <strong>Veyra</strong> (Veyra Studio) is a desktop code editor for <strong>Windows, macOS and Linux</strong>. It pairs
            the Monaco editor with a native Rust core, so it opens fast and its installers are small ({sizes.min && sizes.max ? `${sizes.min}–${sizes.max} MB` : "around 10 MB"} on Windows, macOS and Linux .deb/.rpm{sizes.appImage ? `; the self-contained AppImage is about ${sizes.appImage} MB` : ""}). Git, a real
            terminal, project-wide IntelliSense and Android Studio-style navigation (Search Everywhere, Recent Files and a TODO window)
            are built in. <strong>AI is built in too</strong>: a Claude Code panel beside your code, with Ask Claude and Fix with Claude
            in the editor, using your own Claude account. Veyra has no telemetry, and your code only goes to Claude when you send it a message.
          </p>
          <div className="what-is-links">
            <Link href="/download">Download Veyra free</Link>
            <Link href="/vs-code-alternative">Veyra vs VS Code</Link>
            <Link href="/blog/lightweight-vs-code-alternative-less-memory">Why Veyra uses less memory</Link>
            <a href="https://github.com/fcopensource/veyraeditor">Source code on GitHub</a>
            <Link href="/changelog">What&apos;s new</Link>
          </div>
        </section>

        <section className="trust" data-reveal>
          <span>BUILT WITH</span>
          <b>Rust</b><i /><b>Tauri</b><i /><b>Monaco</b><i /><b>React</b><i /><b>three.js</b>
        </section>

        <section id="showcase" className="showcase" data-reveal>
          <div className="product-shell">
            <div className="window-bar">
              <span className="traffic"><i /><i /><i /></span>
              <b><Image src="/veyra-96.png" width={20} height={20} alt="" />Veyra Studio</b>
              <small><Command size={12} /> K</small>
            </div>
            <div className="screen">
              <Image src="/editor.webp" fill sizes="(max-width: 900px) 96vw, 1100px" alt="The Veyra editor with explorer, code and terminal" />
            </div>
            <div className="float-card left"><Zap size={16} /><span><b>Search Everywhere</b><small>Tap Shift twice</small></span></div>
            <div className="float-card right"><Sparkles size={16} /><span><b>Fix with Claude</b><small>AI beside your code</small></span></div>
            <div className="float-card bottom"><HeartPulse size={16} /><span><b>Health 98 / 100</b><small>Everything running smoothly</small></span></div>
          </div>
        </section>

        <LiveIDE />

        <section id="features" className="section feature-story">
          <div className="section-title" data-reveal>
            <span>// THE WORKSPACE, REIMAGINED</span>
            <h2>Built for flow.<br />Designed with intent.</h2>
            <p>Everything a modern developer reaches for, native and fast, in one calm window.</p>
          </div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, copy }, index) => (
              <article key={title} data-reveal style={{ transitionDelay: `${(index % 4) * 70}ms` }}>
                <div className={"feature-icon tone-" + (index % 6)}><Icon size={22} /></div>
                <h3>{title}</h3>
                <p>{copy}</p>
                <span className="feature-number">0{index + 1}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="star-band" data-reveal aria-labelledby="star-title">
          <span className="star-mark" aria-hidden="true"><Star size={30} /></span>
          <div className="star-copy">
            <h2 id="star-title">Like Veyra? Give it a star.</h2>
            <p>Veyra is free and open source. A GitHub star takes a few seconds and helps other developers find it.</p>
          </div>
          <a className="star-button" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            <Github size={18} />Star on GitHub{stars >= SHOW_STARS_FROM && <b>{compact(stars)}</b>}
          </a>
        </section>

        <section className="platforms" data-reveal>
          <div className="platforms-head">
            <span>// ONE EDITOR, EVERY DESK</span>
            <h2>Native on Windows,<br />macOS and Linux.</h2>
            <p>Tiny installers built from the same source, kept current with signed one-click updates.</p>
          </div>
          <div className="platform-row">
            <Link href="/download" className="platform-tile"><Monitor /><b>Windows</b><small>10 & 11 · .exe / .msi</small></Link>
            <Link href="/download" className="platform-tile"><Apple /><b>macOS</b><small>Apple silicon & Intel · .dmg</small></Link>
            <Link href="/download" className="platform-tile"><Terminal /><b>Linux</b><small>.AppImage · .deb · .rpm</small></Link>
          </div>
          <div className="update-demo" aria-hidden="true">
            <Sparkles size={16} />
            <span><b>A new version is ready</b><small>One click in the top-right corner · signed and verified</small></span>
            <i>↓ Update</i>
          </div>
        </section>

        <section id="connect" className="intelligence" data-reveal>
          <div>
            <span>NEW IN 0.14</span>
            <h2>Code together,<br /><em>in the same room.</em></h2>
            <p>
              Veyra Connect puts a meeting room inside the editor. Talk, share your screen and edit the same
              file live with your team, without leaving your code or opening another app.
            </p>
            <ul>
              <li><Check />Video and voice, with a ring around whoever is speaking</li>
              <li><Check />Live code: everyone sees the file change as you type, with named cursors</li>
              <li><Check />Chat with highlighted code, screen sharing and recordings saved on your computer</li>
            </ul>
            <div className="provider-cloud">{connectHighlights.map(name => <span key={name}>{name}</span>)}</div>
            <Link href="/connect">Explore Veyra Connect <ArrowRight size={14} /></Link>
          </div>
          <div className="ai-demo">
            <header><Video size={15} />VEYRA CONNECT · ROOM K7Q-42 <b>● LIVE</b></header>
            <div className="bubble user">Can you check the parser fix?</div>
            <div className="bubble ai"><i /><p>On it, sharing <code>src/parser.ts</code> live now</p><span>Priya · 3 people in the room</span></div>
            <div className="diff">
              <small>LIVE CODE · src/parser.ts · Priya and Arjun editing</small>
              <pre>
                <del>{"if (input == null) throw err"}</del>{"\n"}
                <ins>{"if (!input?.trim()) return []"}</ins>
              </pre>
              <footer><button>Share screen</button><button>Join the room</button></footer>
            </div>
          </div>
        </section>

        <section className="manifesto" data-reveal>
          <span>ONE WINDOW · EVERY IDEA</span>
          <h2>Stay inside the work.</h2>
          <p>Files, search, terminal, source control and the final diff, arranged as one continuous instrument.</p>
          <div className="signal-line"><i /><i /><i /><i /><i /></div>
        </section>

        <section className="home-blog home-new" data-reveal aria-labelledby="new-title">
          <header>
            <div><span>// NEW FOR VS CODE</span><h2 id="new-title">Fresh from the Veyra team</h2></div>
            <Link className="secondary" href="/extensions#made-by-veyra">All {EXTENSIONS.length} extensions <ArrowRight size={14} /></Link>
          </header>
          <div className="new-grid">
            {[...EXTENSIONS].sort((x, y) => y.order - x.order).slice(0, 3).map(p => (
              <Link key={p.href} href={p.href} className={`new-card tone-${p.tone}`}>
                <Image src={p.icon} width={56} height={56} alt="" />
                <div><small>{p.group}{installsLabel(numbers.perExtension[extensionName(p.href)]) ? ` · ${installsLabel(numbers.perExtension[extensionName(p.href)])}` : ""}</small><h3>{p.title}</h3><p>{p.copy}</p></div>
                <ArrowRight className="new-arrow" size={16} />
              </Link>
            ))}
          </div>
        </section>

        <section className="home-blog home-new" data-reveal aria-labelledby="apps-title">
          <header>
            <div><span>// MORE FROM VEYRA</span><h2 id="apps-title">Apps and plugins from the same team</h2></div>
          </header>
          <div className="new-grid">
            {APPS.filter(app => app.href !== "/download").map(app => (
              <Link key={app.href} href={app.href} className="new-card">
                <Image src={app.icon} width={56} height={56} alt="" />
                <div><small>{app.tag ? `${app.tag} · ` : ""}{app.href === "/jetbrains" ? "Plugins" : "App"}</small><h3>{app.name}</h3><p>{app.copy}</p></div>
                <ArrowRight className="new-arrow" size={16} />
              </Link>
            ))}
          </div>
        </section>

        <section className="home-blog" data-reveal aria-labelledby="blog-title">
          <header>
            <div><span>// FROM THE BLOG</span><h2 id="blog-title">The latest in AI, coding tools and tech</h2></div>
            <Link className="secondary" href="/blog">All {allPosts().length} articles <ArrowRight size={14} /></Link>
          </header>
          <div className="post-grid">
            {allPosts().slice(0, 6).map(post => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="post-card">
                <span className="post-meta"><em>{post.category}</em>{post.readingTime} min read</span>
                <h3>{post.title}</h3>
                <p>{post.description}</p>
                <span className="post-date">{formatDate(post.date)}</span>
              </Link>
            ))}
          </div>
        </section>

        <section id="faq" className="faq" data-reveal aria-labelledby="faq-title">
          <div className="faq-head">
            <span>// QUESTIONS</span>
            <h2 id="faq-title">Frequently asked questions</h2>
            <p>Everything you need to know about Veyra. More answers on the <Link href="/faq">FAQ page</Link>, or <a href="https://github.com/fcopensource/veyraeditor/issues">ask on GitHub</a>.</p>
          </div>
          <div className="faq-list">
            {FAQ.map((item, index) => (
              <details key={item.q} open={index === 0}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="cta" data-reveal>
          <div className="cta-glow" />
          <Image src="/veyra-192.png" width={84} height={84} alt="Veyra" />
          <span>YOUR NEXT IDEA DESERVES A GREAT ROOM</span>
          <h2>Build beyond<br />the ordinary.</h2>
          <p>Download Veyra for free, explore the source, and help shape an editor built for the way software is changing.</p>
          <div>
            <DownloadCTA />
            <a className="secondary" href="https://github.com/fcopensource/veyraeditor"><Github size={16} />View source</a>
          </div>
        </section>

        <section className="ship" data-reveal aria-labelledby="ship-title">
          <div className="ship-head">
            <span>// WHERE OUR WORK LIVES</span>
            <h2 id="ship-title">Made by FlightCoders.<br />Published where developers already are.</h2>
            <p>Apps, extensions, plugins and libraries, each in the store or registry its users install from.</p>
          </div>
          <div className="ship-grid">
            <article className="ship-card fc">
              <div className="ship-logo"><img src="/brand/flightcoders/mark.svg" width={34} height={34} alt="FlightCoders" /></div>
              <small>The company behind Veyra</small>
              <h3>FlightCoders</h3>
              <p>We design, build and maintain everything on this site, and build developer tools, apps and extensions for clients.</p>
              <Link href="/flightcoders">About FlightCoders <ArrowRight size={14} /></Link>
            </article>
            <article className="ship-card ms">
              <div className="ship-logo"><Store size={28} /></div>
              <small>Microsoft Store · Visual Studio Marketplace</small>
              <h3>Microsoft</h3>
              <p>Veyra Studio is in the Microsoft Store for Windows, and our VS Code extensions are on the Visual Studio Marketplace.</p>
              <div className="ship-links"><a href={MS_STORE_URL}>Microsoft Store <ArrowRight size={14} /></a><Link href="/extensions">Extensions <ArrowRight size={14} /></Link></div>
            </article>
            <article className="ship-card jb">
              <div className="ship-logo"><img src="/brand/platforms/jetbrains.svg" width={30} height={30} alt="JetBrains" /></div>
              <small>JetBrains Marketplace</small>
              <h3>JetBrains</h3>
              <p>Plugins for IntelliJ IDEA, WebStorm, PyCharm and the other JetBrains IDEs, from the JetBrains Marketplace.</p>
              <Link href="/jetbrains">JetBrains plugins <ArrowRight size={14} /></Link>
            </article>
            <article className="ship-card py">
              <div className="ship-logo"><img src="/brand/platforms/python.svg" width={30} height={30} alt="Python" /></div>
              <small>Python Package Index</small>
              <h3>Python</h3>
              <p>Open-source libraries for pip: dxray, an X-ray for your data, and veyra-snap, which turns a run of your code into pytest tests.</p>
              <div className="ship-links"><Link href="/dxray">dxray <ArrowRight size={14} /></Link><a href="https://pypi.org/project/dxray/">dxray on PyPI <ArrowRight size={14} /></a><a href="https://pypi.org/project/veyra-snap/">veyra-snap on PyPI <ArrowRight size={14} /></a><Link href="/veyra-snap">veyra-snap <ArrowRight size={14} /></Link></div>
            </article>
          </div>
          <p className="ship-note">Microsoft, JetBrains and Python are trademarks of their owners, named here to say where our software is published. It doesn&apos;t mean they sponsor or endorse it.</p>
        </section>

        <section className="fc-band" data-reveal aria-labelledby="hire-title">
          <img src="/brand/flightcoders/mark.svg" width={64} height={64} alt="" />
          <div>
            <span>FLIGHTCODERS · WORK WITH US</span>
            <h2 id="hire-title">Need a developer tool, app or extension built?</h2>
            <p>The team behind Veyra builds VS Code extensions, desktop apps, browser extensions and web apps for you.</p>
          </div>
          <Link className="fc-primary" href="/flightcoders#start">Start a project <ArrowRight size={16} /></Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
