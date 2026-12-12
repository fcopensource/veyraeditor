import type {Metadata} from 'next';
import Link from 'next/link';
import {Nav} from '@/components/Nav';import {Footer} from '@/components/Footer';import {Breadcrumbs} from '@/components/Breadcrumbs';
import './meetup.css';

export const metadata:Metadata={
  title:'Kinly: dating where both of you have to say yes',
  description:'Kinly is a dating and social app for iPhone. Share moments, follow people you like, and chat once you both say yes.',
  alternates:{canonical:'/flightcoders/kinly'},
};

const PROMISES=[
  ['You choose who can chat','A like can carry a short message. It waits in your message requests until you accept. Chats open only when you both say yes.'],
  ['Passes stay private','Nobody ever sees that you passed on them, and declining a request sends no notice.'],
  ['Following is just following','Follow people to see their moments. It doesn’t let anyone message you.'],
  ['Unmatch, block, report','From any profile or chat, in two taps. Blocking hides you from each other for good. Reports go to real moderators.'],
  ['No exact location','Others see a rough distance, like “4 km away”, never where you are. Your date of birth is never shown, only your age.'],
  ['Delete everything','Delete your account in the app at any time. Your profile, photos, likes, matches and messages are removed with it.'],
];

export default function Kinly(){
  return <><Nav/><Breadcrumbs items={[{name:'FlightCoders',path:'/flightcoders'},{name:'Kinly',path:'/flightcoders/kinly'}]}/><main className="page-shell mu-page">
    <section className="mu-hero">
      <div className="mu-glow" aria-hidden/>
      <span className="mu-kicker">KINLY · BY FLIGHTCODERS · COMING TO IPHONE</span>
      <h1>Meet someone who wants to <em>meet you too.</em></h1>
      <p>Kinly is a dating and social app built on one rule: both of you have to say yes. Share moments, follow people, send a message request, and chat once you’re both in.</p>
      <div className="mu-hero-links"><Link href="/flightcoders/kinly/guidelines">Community Guidelines</Link><Link href="/flightcoders/kinly/privacy">Privacy</Link><Link href="/flightcoders/kinly/terms">Terms</Link></div>
    </section>

    <section className="mu-steps" aria-label="How it works">
      <div><b>1</b><h3>Make your profile</h3><p>A few photos, a line about you, and who you’d like to meet. 18+ only.</p></div>
      <div><b>2</b><h3>Like and say hi</h3><p>Like someone and add a short message. It reaches their message requests. A pass is never shown.</p></div>
      <div><b>3</b><h3>It’s a match</h3><p>When they accept, it’s a match and your chat opens. Follow each other’s moments along the way.</p></div>
    </section>

    <section className="mu-promises">
      <h2>Safety comes first, not as a setting</h2>
      <div>{PROMISES.map(([t,d])=><article key={t}><h3>{t}</h3><p>{d}</p></article>)}</div>
    </section>

    <section className="mu-help">
      <h2>Need help?</h2>
      <p>To report someone, use Report on their profile or in your chat: it blocks them straight away and sends the report to our moderators. For anything else, or if you can’t use the app, email <a href="mailto:hire@flightcoders.com?subject=Kinly">hire@flightcoders.com</a>. If you are in danger, contact your local emergency services first.</p>
    </section>
  </main><Footer/></>;
}
