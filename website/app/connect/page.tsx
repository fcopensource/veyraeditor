import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  BookOpen,Code2,Crown,Download,Eye,FileCode2,GraduationCap,Hand,KeyRound,Lock,MessageSquare,MicOff,MonitorUp,
  Radio,ShieldCheck,Timer,Trophy,UserMinus,UserRoundCheck,Users,Video,Disc,HardDrive,
} from 'lucide-react';
import {Nav} from '@/components/Nav';
import {Footer} from '@/components/Footer';
import {Breadcrumbs} from '@/components/Breadcrumbs';
import {ClosingCTA} from '@/components/ContentPage';
import {absolute,jsonLd} from '@/lib/site';
import './connect.css';

/** The first Veyra Studio version with everything this page describes (screen sharing without echo). */
const SINCE='0.14.2';

export const metadata:Metadata={
  title:'Veyra Connect: Live Code Reviews, Pair Programming and Meetings in Your Editor',
  description:'Meet inside Veyra Studio: video, voice, screen sharing, chat with highlighted code, and live code with named cursors. Host controls, encrypted connections, recordings saved on your own computer. Free.',
  alternates:{canonical:'/connect'},
  keywords:['Veyra Connect','code review meeting','pair programming','live coding','collaborative code editor','screen sharing for developers','video call in editor','hackathon team'],
  openGraph:{url:'/connect',title:'Veyra Connect: meet where the code is',description:'Video, voice, screen sharing, chat and live code, built into Veyra Studio. Free.',images:[{url:'/blog/veyra-connect-room.png',width:1360,height:850,alt:'A Veyra Connect room in Veyra Studio'}]},
};

const FEATURES=[
  {icon:Video,title:'Video and voice',copy:'See and hear everyone in the room, with a ring around whoever is speaking. Check your camera and pick your microphone before you join. We call it Veyra FaceSync.',href:'/facesync'},
  {icon:MonitorUp,title:'Screen sharing',copy:'Share a screen or a window, picture only. Anyone can watch it full screen or save a screenshot of it.'},
  {icon:FileCode2,title:'Live code',copy:'Share the file you have open. Everyone follows it as you type, with a named cursor for each person. The host can let guests edit too.'},
  {icon:MessageSquare,title:'Chat that speaks code',copy:'Markdown, and code blocks highlighted like the editor. Right-click a selection to send it to the chat. Late joiners see what was said.'},
  {icon:Hand,title:'Raise your hand',copy:'Ask to speak without interrupting. Everyone sees the hand on your tile until you lower it.'},
  {icon:Disc,title:'Record a session',copy:'Save the screen and everyone’s voices to a video file in your Videos/Veyra Connect folder. Everyone in the room is told.'},
];

const USES=[
  {icon:Eye,title:'Code reviews',copy:'Walk through a change together: share the file, point at a line with your cursor, and paste the snippet you mean into the chat.'},
  {icon:Code2,title:'Pair programming',copy:'Turn on “Everyone can edit” and both of you type in the same file, each with your own named cursor.'},
  {icon:Users,title:'Team meetings and stand-ups',copy:'A quick call where the code already is. No second app, no browser tab, no meeting link to find.'},
  {icon:Trophy,title:'Hackathon teams',copy:'One room per team. Share the code, review each other’s work, and keep the chat as the team’s notebook.'},
  {icon:GraduationCap,title:'Teaching and mentoring',copy:'Share your screen and your file, take questions with raised hands, and record the session for later.'},
  {icon:BookOpen,title:'Meetups and study groups',copy:'Up to 50 people in a room, with the host in charge of who can speak and who can edit.'},
];

/** Everything here is how Veyra Connect actually works: website/lib/connect.ts, src/connect/ and src-tauri/src/connect.rs. */
const TRUST=[
  {icon:UserRoundCheck,title:'Only signed-in people',copy:'Joining needs a free Veyra account, so everyone in a room has a name. There are no anonymous guests.'},
  {icon:KeyRound,title:'Short-lived, single-room passes',copy:'Our server gives you a signed pass for one room, valid for six hours. It can’t be used for any other room.'},
  {icon:Lock,title:'Encrypted connections',copy:'Video, voice, screen sharing, chat and live code travel over encrypted WebRTC connections (DTLS-SRTP), and the app talks to our server over HTTPS.'},
  {icon:Crown,title:'The host is in charge',copy:'The host can lock the room, mute or remove anyone, choose whether guests can edit shared code, and end the room for everyone.'},
  {icon:Timer,title:'Rooms don’t linger',copy:'A room closes two minutes after the last person leaves, or ten minutes after it’s created if nobody joins.'},
  {icon:HardDrive,title:'Recordings stay on your computer',copy:'A recording is saved only on the computer of the person who records. Nothing is uploaded, and everyone sees that a recording is running.'},
  {icon:MessageSquare,title:'We don’t keep your chat',copy:'Chat and live code go through the room, not our website, and aren’t saved by Veyra. When the room ends, they’re gone.'},
  {icon:ShieldCheck,title:'Your project stays yours',copy:'Nothing is shared until you share it, and then only the one file you choose. Guests can’t open other files in your project.'},
];

const COMPARE:[string,string,string][]=[
  ['Where it happens','Inside your editor','A separate app or browser tab'],
  ['Showing code','Share the file: everyone follows it live','Share your screen and scroll'],
  ['Pointing at a line','Your named cursor','“Can you see where my mouse is?”'],
  ['Code in chat','Highlighted, with its language','Plain text'],
  ['Editing together','Everyone types in the same file','Take turns sharing the screen'],
  ['Recordings','Saved on your own computer','Often uploaded to a cloud'],
];

const FAQ=[
  {q:'Is Veyra Connect free?',a:'Yes. Veyra Connect is built into Veyra Studio, which is free and open source. You need a free Veyra account to start or join a room.'},
  {q:'How many people can join a room?',a:'Up to 50 people in a room. Each person can host up to three rooms at a time.'},
  {q:'Is it end-to-end encrypted?',a:'No. Every connection is encrypted (WebRTC with DTLS-SRTP for media and data, HTTPS for our server), but the media server that relays the room between people can process the streams, as in most video calling services. Veyra doesn’t record or store your calls, chat or code.'},
  {q:'Who can see my code?',a:'Only the people in your room, and only the file you choose to share, while you share it. Guests can’t browse your project, and they can only type in the shared file when the host allows it.'},
  {q:'Where are recordings saved?',a:'On the computer of the person who clicks record, in Videos/Veyra Connect. They are never uploaded. Everyone in the room sees a notice while a recording runs.'},
  {q:'Can someone join with just the link?',a:'They need the room code or invite link and a Veyra account. The host can lock the room at any time, and nobody new can join until it’s unlocked. The invite page only shows the room’s name, the host’s name and how many people are in it.'},
  {q:'Does it work on Mac, Windows and Linux?',a:'Veyra Connect works in Veyra Studio on Windows and macOS. On Linux, video and screen sharing depend on your system’s WebKitGTK media support. The first time, your system asks before Veyra can use your camera and microphone.'},
  {q:'Can I use it from VS Code?',a:'Not yet. Veyra Connect is part of Veyra Studio. It’s a small, free download, and it opens your existing projects.'},
];

export default function ConnectPage(){
  const app={
    '@context':'https://schema.org','@type':'SoftwareApplication',name:'Veyra Connect',applicationCategory:'DeveloperApplication',
    applicationSubCategory:'Collaboration',operatingSystem:'Windows, macOS',url:absolute('/connect'),image:absolute('/blog/veyra-connect-room.png'),
    description:'Live rooms built into Veyra Studio: video, voice, screen sharing, chat with highlighted code, and live code with named cursors.',
    offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},isPartOf:{'@type':'SoftwareApplication',name:'Veyra Studio',url:absolute('/')},
  };
  const faq={'@context':'https://schema.org','@type':'FAQPage',mainEntity:FAQ.map(item=>({'@type':'Question',name:item.q,acceptedAnswer:{'@type':'Answer',text:item.a}}))};

  return <><Nav/><Breadcrumbs items={[{name:'Features',path:'/features'},{name:'Veyra Connect',path:'/connect'}]}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(app)}}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(faq)}}/>
    <main className="page-shell"><div className="content cx-page">
      <section className="cx-hero">
        <div className="cx-hero-glow" aria-hidden="true"/>
        <span className="cx-kicker"><i/>NEW · BUILT INTO VEYRA STUDIO</span>
        <h1>Meet where <em>the code is.</em></h1>
        <p className="cx-intro">Veyra Connect puts video, voice, screen sharing, chat and live code inside your editor. Run code reviews, pair program, hold team meetings and hackathons without leaving your project.</p>
        <div className="cx-actions">
          <Link className="primary" href="/download"><Download size={16}/>Download Veyra Studio, free</Link>
          <a className="secondary" href="#trust"><ShieldCheck size={16}/>How we keep rooms private</a>
        </div>
        <ul className="cx-facts" aria-label="At a glance">
          <li><b>Free</b>with a Veyra account</li>
          <li><b>50</b>people per room</li>
          <li><b>Encrypted</b>connections</li>
          <li><b>Local</b>recordings</li>
        </ul>
      </section>

      <figure className="cx-shot">
        <div className="cx-shot-bar" aria-hidden="true"><span/><span/><span/><b><Radio size={11}/>Team Falcon · 3 people</b></div>
        <Image src="/blog/veyra-connect-room.png" width={1360} height={850} priority alt="A Veyra Connect room in Veyra Studio: a shared screen, three people on camera, and a chat with highlighted code"/>
        <figcaption>A real room in Veyra Studio {SINCE}: a shared screen, three people on camera, and code in the chat. The people are from our test suite.</figcaption>
      </figure>

      <section className="content-section">
        <header><span>HOW IT WORKS</span><h2>From “got a minute?” to coding together in three steps.</h2></header>
        <ol className="cx-steps">
          <li><b>1</b><h3>Start a room</h3><p>Click the camera button on the right edge of Veyra Studio, name the room and click <strong>Start room</strong>. You’re the host.</p></li>
          <li><b>2</b><h3>Share the code</h3><p>Send the room code (like <code>kfp-wxqa-mzt</code>) or the invite link. The link opens Veyra straight into the room.</p></li>
          <li><b>3</b><h3>Work together</h3><p>Talk, share your screen or your file, and review the code line by line, all next to your project.</p></li>
        </ol>
      </section>

      <section className="content-section">
        <header><span>IN THE ROOM</span><h2>Everything a coding meeting needs.</h2></header>
        <div className="cards">{FEATURES.map(item=><article className="card" key={item.title}><item.icon/><h3>{item.title}</h3><p>{item.copy}{'href' in item && item.href && <> <Link href={item.href}>See FaceSync</Link></>}</p></article>)}</div>
      </section>

      <section className="content-section split">
        <div>
          <span className="kicker">LIVE CODE</span>
          <h2>Review code together, not over a screenshot.</h2>
          <p>Share the file you have open and everyone in the room sees it change as you type, highlighted and scrollable, with a named cursor for each person. When the host ticks <strong>Everyone can edit</strong>, guests type in it too, and their changes appear in your editor as they happen.</p>
          <ul>
            <li><Eye/><span>Guests follow the shared file, <strong>read-only</strong> unless the host allows editing</span></li>
            <li><FileCode2/><span>Only the file you share, and only while you share it</span></li>
            <li><MessageSquare/><span>Right-click any selection → <strong>Send to Veyra Connect Chat</strong></span></li>
          </ul>
        </div>
        <Image className="cx-side-shot" src="/blog/veyra-connect-live-code.png" width={1360} height={850} alt="The host's view: a shared file typed in by the host and a guest, and the People tab with host controls"/>
      </section>

      <section className="content-section">
        <header><span>MADE FOR</span><h2>The meetings developers actually have.</h2></header>
        <div className="cards">{USES.map(item=><article className="card" key={item.title}><item.icon/><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
      </section>

      <section className="content-section" id="trust">
        <header><span>PRIVACY AND SECURITY</span><h2>Built to be trusted with your code.</h2><p>Plain facts about how Veyra Connect works, with nothing hidden in the fine print.</p></header>
        <div className="cx-trust">{TRUST.map(item=><article key={item.title}><item.icon/><div><h3>{item.title}</h3><p>{item.copy}</p></div></article>)}</div>
        <p className="cx-trust-note"><ShieldCheck size={14}/>Found a security problem? See our <Link href="/security">security policy</Link>. Veyra Studio is <a href="https://github.com/fcopensource/veyraeditor">open source</a>, so you can read exactly how Connect works.</p>
      </section>

      <section className="content-section">
        <header><span>HOST CONTROLS</span><h2>You decide who joins, speaks and edits.</h2></header>
        <div className="cx-controls">
          <div><Lock/><b>Lock the room</b><span>Nobody new can join</span></div>
          <div><MicOff/><b>Mute someone</b><span>Turn off their microphone</span></div>
          <div><UserMinus/><b>Remove someone</b><span>They leave the room at once</span></div>
          <div><Code2/><b>Allow editing</b><span>Guests can type in the shared file</span></div>
          <div><Radio/><b>End for everyone</b><span>The room closes for all</span></div>
        </div>
      </section>

      <section className="content-section">
        <header><span>WHY IN THE EDITOR</span><h2>Better than a video call next to your code.</h2></header>
        <div className="cx-table" role="table" aria-label="Veyra Connect compared with a separate video call">
          <div role="row" className="head"><span role="columnheader"/><span role="columnheader"><Image src="/veyra-96.png" width={18} height={18} alt=""/>Veyra Connect</span><span role="columnheader"><Video size={16}/>A separate video call</span></div>
          {COMPARE.map(([label,veyra,other])=><div role="row" key={label}><span role="rowheader">{label}</span><span role="cell">{veyra}</span><span role="cell">{other}</span></div>)}
        </div>
      </section>

      <section className="content-section">
        <header><span>FAQ</span><h2>Questions</h2></header>
        <div className="cx-faq">{FAQ.map(item=><details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
        <p className="cx-more"><BookOpen size={14}/>See it in action in the <Link href="/blog/veyra-connect-live-rooms">launch post</Link>, or compare it with <Link href="/live-share-alternative">Live Share</Link>.</p>
      </section>

      <ClosingCTA title="Bring your team into your editor." copy={`Veyra Connect is built into Veyra Studio ${SINCE} and later: free for Windows, macOS and Linux.`}/>
    </div></main><Footer/></>;
}
