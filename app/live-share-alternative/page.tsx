import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {AlertTriangle,Camera,Check,Code2,Disc,FileCode2,Hand,MessageSquare,MonitorUp,Users,Video,X} from 'lucide-react';
import {ClosingCTA,ContentPage} from '@/components/ContentPage';
import {jsonLd,type QA} from '@/lib/site';
import '../connect/connect.css';

/* Facts about Live Share come from Microsoft's own pages (checked 12 December 2026):
   learn.microsoft.com/visualstudio/liveshare/, .../maintenance-mode, .../reference/platform-support,
   and the Live Share Audio Marketplace listing. Facts about Veyra Connect come from src/connect/. */

export const metadata:Metadata={
  title:'Live Share Alternative With Video Calls and Live Code',
  description:'Live Share left Visual Studio in November 2026 and is in maintenance mode in VS Code. Veyra Connect adds video, voice, screen sharing and live code. Free.',
  alternates:{canonical:'/live-share-alternative'},
  keywords:['Live Share alternative','VS Code Live Share alternative','Visual Studio Live Share alternative','Live Share removed Visual Studio 2026','Live Share maintenance mode','pair programming with video','code editor with video call','Visual Studio alternative with video call','VS Code alternative with video call'],
  openGraph:{url:'/live-share-alternative',title:'A Live Share alternative with video built in',description:'Video, voice, screen sharing and live code inside Veyra Studio. Free.',images:[{url:'/blog/veyra-connect-room.png',width:1360,height:850,alt:'A Veyra Connect room: a shared screen, three cameras and a chat'}]},
};

const NEWS=[
  {when:'March 2023',what:'Microsoft deprecated the Live Share Audio extension, the add-on that gave Live Share voice calls.'},
  {when:'2026',what:'Live Share for VS Code entered maintenance mode: Microsoft says no new features are planned.'},
  {when:'November 2026',what:'Visual Studio 2026 version 18.12 shipped without Live Share. Microsoft removed it from Visual Studio.'},
];

const ROWS:[string,string,string][]=[
  ['Video (camera)','Built in, with a camera check before you join','No'],
  ['Voice','Built in, with echo cancellation and noise suppression','Audio extension deprecated in 2023'],
  ['Screen sharing','Built in, up to 1080p, picture only','No (Microsoft suggests Teams)'],
  ['Editing together','The shared file, with a named cursor for each person','The whole project, with co-editing'],
  ['Shared debugging, terminals, servers','No','Yes'],
  ['Chat','Built in, with highlighted code blocks','Not in the core extension'],
  ['Recording','Saved on your own computer, everyone is told','No'],
  ['Host controls','Lock, mute, remove, allow editing, end for all','Read-only mode, approve guests'],
  ['Where it runs','Veyra Studio on Windows and macOS','VS Code (Visual Studio: removed in 18.12)'],
  ['Status','Actively developed','Maintenance mode, no new features planned'],
  ['Price','Free with a Veyra account','Free with a Microsoft or GitHub account'],
];

const FAQ:QA[]=[
  {q:'Is Live Share discontinued?',a:'Not completely. Microsoft removed Live Share from Visual Studio with Visual Studio 2026 version 18.12 (November 2026). The VS Code extension still works, but Microsoft has put it in maintenance mode with no new features planned. Its audio extension was deprecated in March 2023.'},
  {q:'What can I use instead of Live Share in Visual Studio?',a:'Microsoft suggests Teams screen sharing, GitHub pull requests and GitHub Codespaces. If you want to talk, see each other and edit code together in one window, Veyra Connect does that inside Veyra Studio, a free, lightweight editor that opens your existing project folders.'},
  {q:'Does Veyra Connect replace everything Live Share did?',a:'No, and we would rather say so. Live Share shares your whole project, debugging sessions, terminals and local servers. Veyra Connect shares the file you choose, plus video, voice, screen sharing, chat and recordings. For a code review or pair programming on a file, Connect covers it. For co-debugging a large solution, it doesn’t yet.'},
  {q:'Can I keep using Visual Studio for my .NET projects?',a:'Yes. Veyra Studio is a lightweight code editor, not a full .NET IDE. Many teams keep Visual Studio for building and debugging, and open the same folder in Veyra Studio when they want to meet and review code together.'},
  {q:'How many people can join a Veyra Connect room?',a:'Up to 50 people per room. Everyone needs a free Veyra account, so there are no anonymous guests, and the host can lock the room at any time.'},
  {q:'Is Veyra Connect end-to-end encrypted?',a:'No. Every connection is encrypted (WebRTC with DTLS-SRTP, and HTTPS to our server), but the media server that relays a room can process the streams, as in most video calling services. Veyra does not record or store your calls, chat or code.'},
];

export default function LiveShareAlternative(){
  const faq={'@context':'https://schema.org','@type':'FAQPage',mainEntity:FAQ.map(item=>({'@type':'Question',name:item.q,acceptedAnswer:{'@type':'Answer',text:item.a}}))};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(faq)}}/>
  <ContentPage path="/live-share-alternative" crumb="Live Share alternative" kicker="COMPARE · PAIR PROGRAMMING"
    title={<>A Live Share alternative<br/>with video built in.</>}
    intro="Microsoft removed Live Share from Visual Studio in November 2026, and the VS Code extension gets no new features. Veyra Connect puts video, voice, screen sharing, chat and live code in one free editor, so your team can keep coding together.">

    <section className="content-section">
      <header><span>WHAT CHANGED</span><h2>Live Share, in three dates</h2><p>From Microsoft’s own documentation, checked on 12 December 2026.</p></header>
      <ol className="cx-steps">{NEWS.map((item,i)=><li key={item.when}><b>{i+1}</b><h3>{item.when}</h3><p>{item.what}</p></li>)}</ol>
    </section>

    <figure className="cx-shot">
      <div className="cx-shot-bar" aria-hidden="true"><span/><span/><span/><b><Video size={11}/>Code review · 3 people</b></div>
      <Image src="/blog/veyra-connect-room.png" width={1360} height={850} alt="A Veyra Connect room in Veyra Studio: a shared screen, three people on camera, and a chat with highlighted code"/>
      <figcaption>A real Veyra Connect room. The people are from our test suite.</figcaption>
    </figure>

    <section className="content-section">
      <header><span>IN ONE WINDOW</span><h2>Everything a pairing session needs</h2></header>
      <div className="cards">
        <article className="card"><Camera/><h3>See each other</h3><p>Camera video with a check before you join and a ring around whoever is speaking. We call it <Link href="/facesync">Veyra FaceSync</Link>.</p></article>
        <article className="card"><MonitorUp/><h3>Share your screen</h3><p>Up to 1080p, picture only, so there is no echo loop. Anyone can watch it full screen.</p></article>
        <article className="card"><FileCode2/><h3>Edit the same file</h3><p>Share the open file. Everyone follows as you type, with a named cursor each. The host can let guests edit.</p></article>
        <article className="card"><MessageSquare/><h3>Chat that speaks code</h3><p>Paste code and it is highlighted like the editor. Right-click a selection to send it to the chat.</p></article>
        <article className="card"><Hand/><h3>Raise your hand</h3><p>Ask to speak without interrupting, useful for reviews with a bigger team.</p></article>
        <article className="card"><Disc/><h3>Record the session</h3><p>Save it to your own computer for people who missed it. Everyone in the room is told.</p></article>
      </div>
    </section>

    <section className="content-section">
      <header><span>SIDE BY SIDE</span><h2>Veyra Connect and Live Share compared</h2><p>A fair comparison, including what Live Share does that Veyra Connect doesn’t.</p></header>
      <div className="cx-table" role="table" aria-label="Veyra Connect compared with Live Share">
        <div role="row" className="head"><span role="columnheader"/><span role="columnheader"><Image src="/veyra-96.png" width={18} height={18} alt=""/>Veyra Connect</span><span role="columnheader"><Users size={16}/>Live Share</span></div>
        {ROWS.map(([label,veyra,other])=><div role="row" key={label}><span role="rowheader">{label}</span><span role="cell">{veyra}</span><span role="cell">{other}</span></div>)}
      </div>
    </section>

    <section className="content-section split">
      <div>
        <span className="kicker">HONEST ADVICE</span>
        <h2>When Veyra Connect fits, and when it doesn’t</h2>
        <ul>
          <li><Check/><span><strong>Code reviews and pair programming</strong> on a file, with faces and voices</span></li>
          <li><Check/><span><strong>Teaching and mentoring</strong>, with screen sharing, raised hands and recordings</span></li>
          <li><Check/><span><strong>Stand-ups and hackathons</strong> that happen where the code is</span></li>
          <li><X/><span><strong>Debugging a large solution together</strong>: Live Share in VS Code still does shared debugging</span></li>
          <li><X/><span><strong>Linux-first teams</strong>: video depends on your system’s WebKitGTK media support</span></li>
        </ul>
      </div>
      <div className="card">
        <h3 style={{marginTop:0}}>Move a pairing session in five minutes</h3>
        <ol style={{paddingLeft:18,lineHeight:1.8}}>
          <li><Link href="/download">Download Veyra Studio</Link> (free, 7–11 MB) and open your project folder.</li>
          <li>Sign in with a free Veyra account.</li>
          <li>Click the camera button on the right edge and <strong>Start room</strong>.</li>
          <li>Send the room code or invite link to your teammate.</li>
          <li>Share your file, turn on <strong>Everyone can edit</strong>, and talk it through.</li>
        </ol>
        <p style={{display:'flex',gap:6,alignItems:'center',color:'var(--muted)',fontSize:13}}><AlertTriangle size={14}/>Keep Visual Studio or VS Code installed: Veyra opens the same folders.</p>
      </div>
    </section>

    <section className="content-section">
      <header><span>QUESTIONS</span><h2>Live Share alternatives: common questions</h2></header>
      <div className="cx-faq">{FAQ.map(item=><details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
      <p className="cx-more"><Code2 size={14}/>Read more about <Link href="/connect">Veyra Connect</Link>, <Link href="/facesync">FaceSync</Link> and <Link href="/blog/live-share-removed-visual-studio-2026">what Live Share’s removal means for your team</Link>.</p>
      <p className="cx-more">Sources: <a href="https://learn.microsoft.com/en-us/visualstudio/liveshare/">Live Share documentation</a>, <a href="https://learn.microsoft.com/en-us/visualstudio/liveshare/maintenance-mode">Live Share maintenance mode</a>, <a href="https://learn.microsoft.com/en-us/visualstudio/liveshare/reference/platform-support">platform support</a>, <a href="https://marketplace.visualstudio.com/items?itemName=MS-vsliveshare.vsliveshare-audio">Live Share Audio (deprecated)</a>.</p>
    </section>

    <ClosingCTA title="Keep coding together." copy="Veyra Studio with Veyra Connect is free for Windows and macOS. It opens the projects you already have."/>
  </ContentPage></>;
}
