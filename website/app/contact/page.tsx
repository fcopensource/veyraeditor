import type {Metadata} from 'next';
import Link from 'next/link';
import {ArrowRight,Briefcase,Bug,CreditCard,LockKeyhole,Mail,PenLine,ShieldAlert} from 'lucide-react';
import {ContentPage} from '@/components/ContentPage';
import {CONTACT_EMAIL,GITHUB_URL,OG_IMAGE} from '@/lib/site';

export const metadata:Metadata={
  title:'Contact Veyra',
  description:'How to reach the people behind Veyra: email, bug reports on GitHub, security reports, privacy questions and corrections to our articles.',
  alternates:{canonical:'/contact'},
  openGraph:{images:[OG_IMAGE],url:'/contact',title:'Contact Veyra'},
};

const mail=(subject:string)=>`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;

export default function Contact(){
  return <ContentPage path="/contact" crumb="Contact" kicker="CONTACT" title="Talk to the people who build Veyra."
    intro="Veyra, its apps and this website are made by a small team at FlightCoders. Every message is read by a person.">

    <section className="content-section">
      <header><span>EMAIL</span><h2>Write to us</h2><p>The quickest way to reach us is email: <a href={mail('Hello from veyraeditor.com')}>{CONTACT_EMAIL}</a>. We usually reply within two working days.</p></header>
      <div className="cards">
        <a className="card" href={mail('Question about Veyra')}><Mail/><h3>Questions and feedback</h3><p>Anything about Veyra Studio, our extensions, apps or this website.</p><span className="card-link">Send an email <ArrowRight size={14}/></span></a>
        <a className="card" href={mail('Correction to an article')}><PenLine/><h3>Corrections</h3><p>Spotted a mistake in one of our articles or guides? Tell us the page and what&apos;s wrong, and we&apos;ll fix it and update the date.</p><span className="card-link">Report a correction <ArrowRight size={14}/></span></a>
        <a className="card" href={mail('Veyra privacy')}><LockKeyhole/><h3>Privacy and your data</h3><p>Questions about what we store, or a request to see or delete your data.</p><span className="card-link">Ask about privacy <ArrowRight size={14}/></span></a>
      </div>
    </section>

    <section className="content-section">
      <header><span>MORE WAYS</span><h2>Bugs, security and work</h2></header>
      <div className="cards">
        <a className="card" href={GITHUB_URL+'/issues/new'}><Bug/><h3>Report a bug</h3><p>Open an issue on GitHub with the steps to reproduce it, your operating system and the Veyra version.</p><span className="card-link">Open an issue <ArrowRight size={14}/></span></a>
        <Link className="card" href="/security"><ShieldAlert/><h3>Security issues</h3><p>Please don&apos;t post security problems publicly. Our security page explains how to report them privately.</p><span className="card-link">Security policy <ArrowRight size={14}/></span></Link>
        <Link className="card" href="/flightcoders"><Briefcase/><h3>Work with us</h3><p>FlightCoders builds web, mobile and desktop software for clients.</p><span className="card-link">Hire FlightCoders <ArrowRight size={14}/></span></Link>
        <Link className="card" href="/pay"><CreditCard/><h3>Pay or support us</h3><p>Pay an invoice from us, or say thanks for Veyra with any amount, by card or UPI.</p><span className="card-link">Go to payments <ArrowRight size={14}/></span></Link>
      </div>
    </section>

    <section className="content-section">
      <header><span>ABOUT OUR ARTICLES</span><h2>How we write</h2>
        <p>Our <Link href="/blog">guides</Link> are written by developers who use these tools every day. We test the commands and code we publish, link to the official sources for news, and update articles when tools change. We don&apos;t accept paid posts. Ads on this website are shown by Google and never influence what we write; see our <Link href="/privacy">privacy policy</Link>.</p>
      </header>
    </section>
  </ContentPage>;
}
