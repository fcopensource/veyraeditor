import type {Metadata} from 'next';
import Link from 'next/link';
import {Nav} from '@/components/Nav';import {Footer} from '@/components/Footer';

export const metadata:Metadata={
  title:'Veyra Meetup Community Guidelines',
  description:'How to be a good member of Veyra Meetup, and what gets an account removed.',
  alternates:{canonical:'/meetup/guidelines'},
};

export default function MeetupGuidelines(){
  return <><Nav/><main className="page-shell"><article className="legal">
    <div className="page-head"><span>COMMUNITY</span><h1>Veyra Meetup Community Guidelines</h1><p>Last updated 6 December 2026</p></div>
    <p>Veyra Meetup is built on consent: you only talk to people who said yes to you too. These guidelines keep it kind and safe. Breaking them can get your photos removed or your account suspended permanently.</p>

    <h2>Be yourself</h2>
    <ul>
      <li>Use your real first name, your real age and recent photos that clearly show you.</li>
      <li>Don&apos;t pretend to be someone else, and don&apos;t use photos of other people, celebrities or AI-generated faces.</li>
      <li>You must be 18 or over. Never post photos of children on their own.</li>
    </ul>

    <h2>Be respectful</h2>
    <ul>
      <li>No harassment, threats, bullying or pressure. If someone doesn&apos;t reply or unmatches, let it go.</li>
      <li>No hate: nothing that attacks people for their race, ethnicity, religion, caste, nationality, gender, sexual orientation, disability or health.</li>
      <li>No nudity or sexual content in photos, and no sexual messages that weren&apos;t welcomed.</li>
      <li>No violence, weapons or illegal drugs in photos.</li>
    </ul>

    <h2>Be honest</h2>
    <ul>
      <li>Never ask for money, gifts, crypto, bank details or investments. Report anyone who does.</li>
      <li>No advertising, selling, sex work or promoting other apps and accounts.</li>
    </ul>

    <h2>If something is wrong</h2>
    <p>Use <strong>Report</strong> on a profile or in a chat. It blocks the person straight away, so you will never see each other again, and sends the report to our moderators. Moderators review reports, usually within 24 hours, and remove content or accounts that break these guidelines. If you are in danger, contact your local emergency services first.</p>
    <p>You can also email <a href="mailto:hire@flightcoders.com?subject=Veyra%20Meetup%20report">hire@flightcoders.com</a>. See the <Link href="/meetup/terms">Terms of Use</Link> and <Link href="/meetup/privacy">Privacy Policy</Link>.</p>
  </article></main><Footer/></>;
}
