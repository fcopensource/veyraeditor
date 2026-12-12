import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  AudioLines,Camera,Crown,Disc,Download,Eye,FlipHorizontal2,Gauge,Hand,HardDrive,Lock,Mic,MicOff,
  MonitorUp,Radio,ScanFace,ShieldCheck,SlidersHorizontal,Sparkles,Video,VideoOff,Wifi,
} from 'lucide-react';
import {Nav} from '@/components/Nav';
import {Footer} from '@/components/Footer';
import {Breadcrumbs} from '@/components/Breadcrumbs';
import {ClosingCTA} from '@/components/ContentPage';
import {absolute,jsonLd} from '@/lib/site';
import '../connect/connect.css';
import './facesync.css';

/** FaceSync is the camera, voice and screen side of Veyra Connect. Every fact here comes from src/connect/ConnectPanel.tsx and src-tauri/src/connect.rs. */
const SINCE='0.14.2';

export const metadata:Metadata={
  title:'Veyra FaceSync: Video Calls Inside Your Code Editor',
  description:'Veyra FaceSync is the camera and voice side of Veyra Connect: check your camera before you join, a ring around whoever is speaking, echo-free screen sharing, screenshots and local recordings. Free in Veyra Studio.',
  alternates:{canonical:'/facesync'},
  keywords:['Veyra FaceSync','video call in code editor','webcam in IDE','developer video call','pair programming video','code review video call','Veyra Connect camera'],
  openGraph:{url:'/facesync',title:'Veyra FaceSync: face to face, in sync with your code',description:'Camera, voice and screen sharing built into Veyra Studio. Free.',images:[{url:'/blog/veyra-connect-room.png',width:1360,height:850,alt:'Veyra FaceSync camera tiles next to a shared screen in Veyra Studio'}]},
};

const PEOPLE=[
  {name:'Asha',color:'#68f4d1',speaking:true,mic:true,host:true},
  {name:'Leo',color:'#9673ff',speaking:false,mic:true,hand:true},
  {name:'Mira',color:'#ffca56',speaking:false,mic:false},
  {name:'Tomás',color:'#ff7a90',speaking:false,mic:true},
];

const FEATURES=[
  {icon:ScanFace,title:'Camera check before you join',copy:'A live preview of your camera before you enter the room. Pick your camera and microphone, and turn either one off, before anyone sees or hears you.'},
  {icon:AudioLines,title:'A ring around whoever speaks',copy:'The tile of the person talking lights up, so you always know who said what, even with the sound low.'},
  {icon:FlipHorizontal2,title:'A mirror for yourself only',copy:'Your own tile is mirrored, like looking in a mirror. Everyone else sees you the right way round, so text behind you reads normally.'},
  {icon:Mic,title:'Clean voice',copy:'Echo cancellation, noise suppression and automatic volume are on for every microphone, so keyboards and fans stay in the background.'},
  {icon:Gauge,title:'Sharp video that adapts',copy:'Cameras send 540p in several qualities at once. Each person gets the quality their connection and tile size need, and nothing is sent that nobody is watching.'},
  {icon:MonitorUp,title:'Screen sharing without echo',copy:'Share a screen or a window in up to 1080p. It sends the picture only, never your computer’s sound, so there is no echo loop.'},
  {icon:Camera,title:'Screenshot any tile',copy:'One click saves a PNG of anyone’s camera or a shared screen, to the Veyra Connect folder in your Videos folder.'},
  {icon:Disc,title:'Record on your own computer',copy:'Record the screen and everyone’s voices to a video file on your computer. Everyone in the room sees that a recording is running.'},
];

const MOMENTS=[
  {time:'00:00',title:'Check yourself',copy:'Open the camera panel, look at your preview, choose your microphone. Fix your hair if you like. Nobody can see you yet.'},
  {time:'00:20',title:'Join face to face',copy:'Click Join. Your tile appears next to everyone else’s, with your name, your mic state and a crown if you host.'},
  {time:'01:00',title:'Talk through the code',copy:'The speaking ring follows the conversation. Share your screen, or share the file itself with Veyra Connect’s live code.'},
  {time:'12:30',title:'Keep the moment',copy:'Grab a screenshot of the whiteboard someone held up, or keep a full recording of the walkthrough for the people who missed it.'},
];

const FAQ=[
  {q:'What is Veyra FaceSync?',a:'FaceSync is our name for the camera, voice and screen sharing side of Veyra Connect, the live rooms built into Veyra Studio. It sits next to Connect’s chat and live code, so you can see your team and the code in one window.'},
  {q:'Is it free?',a:'Yes. FaceSync is part of Veyra Studio, which is free and open source. You need a free Veyra account to start or join a room.'},
  {q:'Can people see me before I join?',a:'No. The camera preview before you join is only on your screen. Nothing is sent until you click Join, and you can join with the camera or microphone off.'},
  {q:'How many cameras can be in one call?',a:'A room holds up to 50 people. Video adapts to each person’s connection, and video nobody is watching is not sent.'},
  {q:'Does screen sharing share my computer’s sound?',a:'No. Screen sharing sends the picture only, in up to 1080p at 15 frames per second. That keeps your voice clear and avoids echo.'},
  {q:'Where do screenshots and recordings go?',a:'To the Veyra Connect folder inside your Videos folder, on your own computer. They are never uploaded. Everyone in the room is told while a recording runs.'},
  {q:'Is video end-to-end encrypted?',a:'No. Video and voice travel over encrypted WebRTC connections (DTLS-SRTP), but the media server that relays the room can process the streams, as in most video calling services. Veyra doesn’t record or store your calls.'},
  {q:'Which systems does it work on?',a:'Windows and macOS in Veyra Studio. On Linux, camera and screen sharing depend on your system’s WebKitGTK media support. The first time, your system asks before Veyra can use your camera and microphone.'},
];

export default function FaceSyncPage(){
  const app={
    '@context':'https://schema.org','@type':'SoftwareApplication',name:'Veyra FaceSync',applicationCategory:'DeveloperApplication',
    applicationSubCategory:'Video calling',operatingSystem:'Windows, macOS',url:absolute('/facesync'),image:absolute('/blog/veyra-connect-room.png'),
    description:'Camera, voice and screen sharing inside Veyra Studio, part of Veyra Connect.',
    offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},isPartOf:{'@type':'SoftwareApplication',name:'Veyra Studio',url:absolute('/')},
  };
  const faq={'@context':'https://schema.org','@type':'FAQPage',mainEntity:FAQ.map(item=>({'@type':'Question',name:item.q,acceptedAnswer:{'@type':'Answer',text:item.a}}))};

  return <><Nav/><Breadcrumbs items={[{name:'Features',path:'/features'},{name:'Veyra Connect',path:'/connect'},{name:'Veyra FaceSync',path:'/facesync'}]}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(app)}}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(faq)}}/>
    <main className="page-shell"><div className="content cx-page fs-page">
      <section className="cx-hero fs-hero">
        <div className="cx-hero-glow fs-glow" aria-hidden="true"/>
        <span className="cx-kicker"><i/>VEYRA FACESYNC · PART OF VEYRA CONNECT</span>
        <h1>Face to face,<br/><em>in sync with your code.</em></h1>
        <p className="cx-intro">FaceSync brings your team’s cameras and voices into Veyra Studio. See who’s talking, share your screen without echo, and keep the moment with a screenshot or a recording, right next to the code you’re discussing.</p>
        <div className="cx-actions">
          <Link className="primary" href="/download"><Download size={16}/>Download Veyra Studio, free</Link>
          <Link className="secondary" href="/connect"><Radio size={16}/>Explore Veyra Connect</Link>
        </div>
      </section>

      <figure className="fs-stage" aria-label="An illustration of a FaceSync call: four camera tiles and a code editor">
        <div className="fs-stage-bar" aria-hidden="true"><span/><span/><span/><b><Radio size={11}/>Code review · 4 people</b><em><Disc size={11}/>REC</em></div>
        <div className="fs-stage-body">
          <div className="fs-code" aria-hidden="true">
            <p><i>1</i><s className="k">export</s> <s className="k">async function</s> <s className="f">checkout</s>(cart) {'{'}</p>
            <p><i>2</i>  <s className="k">const</s> total = <s className="f">sum</s>(cart.items);</p>
            <p className="hl"><i>3</i>  <s className="k">if</s> (total &lt;= <s className="n">0</s>) <s className="k">throw</s> <s className="k">new</s> <s className="f">Error</s>(<s className="s">&apos;Empty cart&apos;</s>);<u style={{'--who':'#9673ff'} as React.CSSProperties}>Leo</u></p>
            <p><i>4</i>  <s className="k">return</s> <s className="f">charge</s>(total);</p>
            <p><i>5</i>{'}'}</p>
          </div>
          <div className="fs-tiles">
            {PEOPLE.map(person=><div key={person.name} className={'fs-tile'+(person.speaking?' speaking':'')} style={{'--who':person.color} as React.CSSProperties}>
              <span className="fs-face" aria-hidden="true">{person.name[0]}</span>
              <span className="fs-name">{person.mic?<Mic size={10}/>:<MicOff size={10}/>}{person.name}{person.host&&<Crown size={10} className="fs-crown"/>}</span>
              {person.hand&&<span className="fs-hand" aria-hidden="true">✋</span>}
              {person.speaking&&<span className="fs-wave" aria-hidden="true"><i/><i/><i/><i/></span>}
            </div>)}
          </div>
        </div>
        <figcaption>An illustration of a FaceSync call. The names are made up.</figcaption>
      </figure>

      <ul className="cx-facts fs-facts" aria-label="At a glance">
        <li><b>540p</b>adaptive camera video</li>
        <li><b>1080p</b>screen sharing</li>
        <li><b>50</b>people per room</li>
        <li><b>Free</b>with a Veyra account</li>
      </ul>

      <section className="content-section">
        <header><span>WHAT YOU GET</span><h2>A video call that knows it lives in an editor.</h2></header>
        <div className="fs-grid">{FEATURES.map(item=><article key={item.title}><item.icon/><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
      </section>

      <section className="content-section split">
        <div>
          <span className="kicker">BEFORE YOU JOIN</span>
          <h2>No more “can you hear me?”</h2>
          <p>Every FaceSync call starts with a check. You see your own camera, choose which camera and microphone to use, and decide whether to join with them on or off. Nothing leaves your computer until you click <strong>Join</strong>.</p>
          <ul>
            <li><Eye/><span>A private preview that only you can see</span></li>
            <li><SlidersHorizontal/><span>Choose a camera and microphone when you have more than one</span></li>
            <li><VideoOff/><span>Join with the camera off and turn it on when you’re ready</span></li>
          </ul>
        </div>
        <div className="fs-prejoin" aria-hidden="true">
          <div className="fs-preview"><span className="fs-face big">Y</span><em>Only you can see this</em></div>
          <div className="fs-select"><Video size={13}/>Camera<b>Built-in camera</b></div>
          <div className="fs-select"><Mic size={13}/>Microphone<b>USB headset</b></div>
          <div className="fs-toggles"><span className="on"><Mic size={14}/></span><span className="on"><Video size={14}/></span><strong>Join room</strong></div>
        </div>
      </section>

      <section className="content-section">
        <header><span>A CALL, MINUTE BY MINUTE</span><h2>From hello to “thanks, merged”.</h2></header>
        <ol className="fs-timeline">{MOMENTS.map(item=><li key={item.time}><time>{item.time}</time><h3>{item.title}</h3><p>{item.copy}</p></li>)}</ol>
      </section>

      <figure className="cx-shot">
        <div className="cx-shot-bar" aria-hidden="true"><span/><span/><span/><b><Radio size={11}/>Team Falcon · 3 people</b></div>
        <Image src="/blog/veyra-connect-room.png" width={1360} height={850} alt="FaceSync in Veyra Studio: a shared screen, three people on camera, and a chat with highlighted code"/>
        <figcaption>The real thing, in Veyra Studio {SINCE}: three cameras, a shared screen and the chat. The people are from our test suite.</figcaption>
      </figure>

      <section className="content-section">
        <header><span>PRIVACY</span><h2>Your face, your rules.</h2></header>
        <div className="cx-trust">
          <article><Lock/><div><h3>Encrypted on the way</h3><p>Camera, voice and screen travel over encrypted WebRTC connections (DTLS-SRTP). It isn’t end-to-end encrypted, and we say so plainly.</p></div></article>
          <article><HardDrive/><div><h3>Nothing is stored by Veyra</h3><p>We don’t record or keep your calls. Screenshots and recordings are saved only on the computer of the person who takes them.</p></div></article>
          <article><Disc/><div><h3>No secret recordings</h3><p>When anyone records, everyone in the room is told while the recording runs.</p></div></article>
          <article><Crown/><div><h3>The host keeps order</h3><p>The host can mute anyone’s microphone, remove people, lock the room and end the call for everyone.</p></div></article>
          <article><Hand/><div><h3>Speak without interrupting</h3><p>Raise your hand and a ✋ appears on your tile until you lower it.</p></div></article>
          <article><Wifi/><div><h3>Kind to slow connections</h3><p>Video adapts to each person’s connection and only what’s on screen is sent, so a weak link doesn’t ruin the call.</p></div></article>
        </div>
        <p className="cx-trust-note"><ShieldCheck size={14}/>Read the full <Link href="/connect#trust">Veyra Connect privacy and security facts</Link>.</p>
      </section>

      <section className="content-section">
        <header><span>FAQ</span><h2>Questions</h2></header>
        <div className="cx-faq">{FAQ.map(item=><details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
        <p className="cx-more"><Sparkles size={14}/>FaceSync works together with Connect’s <Link href="/connect">chat and live code</Link>.</p>
      </section>

      <ClosingCTA title="See your team. Ship the code." copy={`Veyra FaceSync is built into Veyra Studio ${SINCE} and later: free for Windows and macOS.`}/>
    </div></main><Footer/></>;
}
