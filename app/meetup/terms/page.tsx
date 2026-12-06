import type {Metadata} from 'next';
import Link from 'next/link';
import {Nav} from '@/components/Nav';import {Footer} from '@/components/Footer';

export const metadata:Metadata={
  title:'Veyra Meetup Terms of Use',
  description:'The rules for using Veyra Meetup, including zero tolerance for abusive content and abusive members.',
  alternates:{canonical:'/meetup/terms'},
};

export default function MeetupTerms(){
  return <><Nav/><main className="page-shell"><article className="legal">
    <div className="page-head"><span>LEGAL</span><h1>Veyra Meetup Terms of Use</h1><p>Last updated 7 December 2026</p></div>
    <p>These terms apply when you use Veyra Meetup, a dating app made by Veyra, a FlightCoders company. By creating a profile you agree to them.</p>

    <h2>Who can use Veyra Meetup</h2>
    <p>You must be at least 18 years old and allowed to use a dating service where you live. You may have only one profile, and it must be about you: your real first name, your real age and photos of you.</p>

    <h2>Zero tolerance for objectionable content and abuse</h2>
    <p>There is <strong>no tolerance</strong> for objectionable content or abusive members. You must follow the <Link href="/meetup/guidelines">Community Guidelines</Link>. In particular, you must not post or send nudity or sexual content, harass, threaten or bully anyone, post hateful content, impersonate someone, scam or ask for money, or advertise. We review reports, remove content that breaks these rules and suspend the accounts responsible, usually within 24 hours.</p>

    <h2>Your content</h2>
    <p>You own the photos and text you add. You give us permission to store them and show them to other members so the app can work. You are responsible for what you post and send.</p>

    <h2>Posts</h2>
    <p>Posts you share (a photo and a caption) can be seen and liked by other members. The same rules apply to posts as to profiles and messages. You can delete your posts at any time.</p>

    <h2>Veyra Meetup Plus</h2>
    <p>Veyra Meetup is free to use, with up to 50 likes and 30 messages a day. Veyra Meetup Plus is an optional subscription that removes these limits. It is bought and billed through your Apple ID at the price shown in the app before you confirm.</p>
    <ul>
      <li>The subscription renews automatically at the end of each period unless you turn off auto-renew at least 24 hours before it ends. Your Apple ID is charged for the renewal within 24 hours before the period ends.</li>
      <li>You can manage or cancel it at any time in your iPhone&apos;s <em>Settings → your name → Subscriptions</em>. Cancelling stops the next renewal; Plus stays on until the end of the period you paid for.</li>
      <li>Refunds are handled by Apple under its own policies. Deleting your Veyra account does not cancel the subscription; cancel it in Settings too.</li>
    </ul>

    <h2>Meeting people</h2>
    <p>We do not run criminal background checks on members. Be careful when you talk to or meet someone: meet in a public place, tell a friend where you&apos;ll be, and never send money. Unmatch, block or report anyone who makes you uncomfortable.</p>

    <h2>Ending your use</h2>
    <p>You can delete your account in the app at any time. We may suspend or delete accounts that break these terms or the Community Guidelines.</p>

    <h2>The service</h2>
    <p>Veyra Meetup is provided as it is. We work to keep it available and safe, but we can&apos;t promise it will always be available or that you will find a match. To the extent the law allows, we are not responsible for how other members behave.</p>

    <h2>Contact</h2>
    <p>Email <a href="mailto:hire@flightcoders.com?subject=Veyra%20Meetup">hire@flightcoders.com</a>. See also the <Link href="/meetup/privacy">Privacy Policy</Link>.</p>
  </article></main><Footer/></>;
}
