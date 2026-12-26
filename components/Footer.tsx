import Image from 'next/image';
import Link from 'next/link';
import {getLiveProducts} from '@/lib/catalog';

export async function Footer(){
  const {extensions:EXTENSIONS}=await getLiveProducts();
  return <footer className="site-footer">
    <div className="footer-brand">
      <Link className="brand" href="/"><span><Image src="/veyra-96.png" width={30} height={30} alt=""/></span><b>Veyra</b><i>STUDIO</i></Link>
      <p>A fast, lightweight AI code editor with Claude Code, Git, a real terminal and Search Everywhere built in. No tracking.</p>
    </div>
    <div><strong>Product</strong><Link href="/download">Veyra Studio</Link><Link href="/pdf">Veyra PDF</Link><Link href="/salesforce-studio">Salesforce Studio</Link><Link href="/features">Features</Link><Link href="/connect">Veyra Connect</Link><Link href="/download">Download</Link><Link href="/changelog">Changelog</Link><Link href="/roadmap">Roadmap</Link></div>
    <div className="footer-extensions"><strong>VS Code extensions</strong><div style={{gridTemplateRows:`repeat(${Math.ceil(EXTENSIONS.length/2)},auto)`}}>{[...EXTENSIONS].sort((a,b)=>a.name.localeCompare(b.name)).map(item=><Link key={item.href} href={item.href}>{item.name}</Link>)}</div><Link className="footer-all" href="/extensions">All extensions →</Link></div>
    <div><strong>Resources</strong><Link href="/docs">Documentation</Link><Link href="/blog">Blog</Link><Link href="/news">Tech News</Link><Link href="/jobs">Developer jobs</Link><Link href="/hackathons">Hackathons</Link><Link href="/faq">FAQ</Link><Link href="/vs-code-alternative">VS Code alternative</Link><Link href="/live-share-alternative">Live Share alternative</Link><a href="https://github.com/fcopensource/veyraeditor/issues">Report an issue</a></div>
    <div><strong>Company</strong><Link href="/about">About</Link><Link href="/flightcoders">Hire FlightCoders</Link><Link href="/security">Security</Link><Link href="/contact">Contact</Link><Link href="/pay">Pay or support us</Link><a href="https://github.com/fcopensource/veyraeditor">Source code</a><Link href="/login">Log in</Link><Link href="/register">Create account</Link></div>
    <div className="footer-legal"><small>© 2026 Veyra Studio · MIT licensed</small><span><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></span></div>
  </footer>;
}
