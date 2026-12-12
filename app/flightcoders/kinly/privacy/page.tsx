import type {Metadata} from 'next';
import Link from 'next/link';
import {Nav} from '@/components/Nav';import {Footer} from '@/components/Footer';

export const metadata:Metadata={
  title:'Kinly Privacy Policy',
  description:'What Kinly stores, who can see it, and how to delete it.',
  alternates:{canonical:'/flightcoders/kinly/privacy'},
};

export default function MeetupPrivacy(){
  return <><Nav/><main className="page-shell"><article className="legal">
    <div className="page-head"><span>LEGAL</span><h1>Kinly Privacy Policy</h1><p>Last updated 8 December 2026</p></div>
    <p>Kinly is a dating app for iPhone made by FlightCoders. This policy explains what the app stores, who can see it and how you can delete it. We do not sell your data, we do not show ads, and we do not use your data to track you across other apps or websites.</p>

    <h2>What we store</h2>
    <ul>
      <li><strong>Your Kinly account:</strong> your name, email address and a securely hashed password. It is a FlightCoders account, so the same email and password also sign you in to our other apps. Your email is never shown to other members.</li>
      <li><strong>Your profile:</strong> first name, date of birth, gender, who you&apos;d like to meet, your photos, and anything you choose to add (a bio, job, prompt answer, interests, city).</li>
      <li><strong>Your rough location</strong>, only if you allow it: rounded to about one kilometre and used only to work out an approximate distance. Your exact location is never stored.</li>
      <li><strong>Your activity:</strong> who you liked or passed, your matches, your messages, your posts and post likes, who you follow, and the people you blocked or reported.</li>
      <li><strong>Kinly Plus:</strong> if you subscribe, the App Store transaction details we need to confirm it (product, transaction ID, expiry date). Payment is handled entirely by Apple: we never see your card or payment details.</li>
    </ul>

    <h2>Who can see what</h2>
    <ul>
      <li>Other members can see your profile: first name, <strong>age</strong> (not your date of birth), photos, the details you added and a rough distance (for example &ldquo;4 km away&rdquo;).</li>
      <li>Your posts can be seen by other members, with how many people liked them.</li>
      <li><strong>Likes and message requests:</strong> when you like someone, they see your profile and any message you added in their message requests. If they accept, it’s a match and your chat opens. A pass is never shown to anyone.</li>
      <li><strong>Follows:</strong> other members can see how many followers you have and how many people you follow. You can see the list of your own followers.</li>
      <li>Your messages are visible only to you and the person you matched with, and to our moderators when a member reports a conversation.</li>
      <li>People you block, and people who block you, can no longer see each other at all.</li>
    </ul>

    <h2>Moderation</h2>
    <p>When someone reports a profile, our moderators review the report, the reported profile and its photos, and can remove photos or suspend the account. Reports are kept after the reporter deletes their account so that action can still be taken, but the reporter&apos;s identity is then removed from the report.</p>

    <h2>Where your data is stored</h2>
    <p>Your data is stored on FlightCoders' servers and sent over encrypted (HTTPS) connections. Messages are not end-to-end encrypted.</p>

    <h2>Deleting your data</h2>
    <p>You can delete your account at any time in the app: <em>Profile → Settings → Delete account</em>. This permanently deletes your Kinly account (and with it your sign-in for our other apps), profile, photos, posts, likes, matches and messages. If you can&apos;t use the app, email us and we will delete it for you.</p>

    <h2>Age</h2>
    <p>Kinly is only for adults aged 18 and over. We check your date of birth when you create your profile. If we learn that a member is under 18, we delete their account.</p>

    <h2>Changes</h2>
    <p>If this policy changes, we will update this page and the date above.</p>

    <h2>Contact</h2>
    <p>Email <a href="mailto:hire@flightcoders.com?subject=Kinly%20privacy">hire@flightcoders.com</a>. See also the <Link href="/flightcoders/kinly/terms">Terms of Use</Link> and <Link href="/flightcoders/kinly/guidelines">Community Guidelines</Link>.</p>
  </article></main><Footer/></>;
}
