import type {Metadata} from 'next';
import Link from 'next/link';
import {Nav} from '@/components/Nav';import {Footer} from '@/components/Footer';
import './meetup.css';

export const metadata:Metadata={
  title:'Veyra Meetup: dating where both of you have to say yes',
  description:'Veyra Meetup is a dating and social app for iPhone. Share moments, follow people you like, and chat once you both say yes.',
  alternates:{canonical:'/meetup'},
};

const PROMISES=[
  ['You choose who can chat','A like can carry a short message. It waits in your message requests until you accept. Chats open only when you both say yes.'],
  ['Passes stay private','Nobody ever sees that you passed on them, and declining a request sends no notice.'],
  ['Following is just following','Follow people to see their moments. It doesn’t let anyone message you.'],
  ['Unmatch, block, report','From any profile or chat, in two taps. Blocking hides you from each other for good. Reports go to real moderators.'],
  ['No exact location','Others see a rough distance, like “4 km away”, never where you are. Your date of birth is never shown, only your age.'],
  ['Delete everything','Delete your account in the app at any time. Your profile, photos, likes, matches and messages are removed with it.'],
];

export default function Meetup(){
  return <><Nav/><main className="page-shell mu-page">
    <section className="mu-hero">
      <div className="mu-glow" aria-hidden/>
      <span className="mu-kicker">VEYRA MEETUP · COMING TO IPHONE</span>
      <h1>Meet someone who wants to <em>meet you too.</em></h1>
      <p>Veyra Meetup is a dating and social app built on one rule: both of you have to say yes. Share moments, follow people, send a message request, and chat once you’re both in.</p>
      <div className="mu-hero-links"><Link href="/meetup/guidelines">Community Guidelines</Link><Link href="/meetup/privacy">Privacy</Link><Link href="/meetup/terms">Terms</Link></div>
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
      <p>To report someone, use Report on their profile or in your chat: it blocks them straight away and sends the report to our moderators. For anything else, or if you can’t use the app, email <a href="mailto:hire@flightcoders.com?subject=Veyra%20Meetup">hire@flightcoders.com</a>. If you are in danger, contact your local emergency services first.</p>
    </section>
  </main><Footer/></>;
}
