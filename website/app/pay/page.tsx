import type {Metadata} from 'next';
import Link from 'next/link';
import {CreditCard,Globe2,Receipt} from 'lucide-react';
import {ContentPage} from '@/components/ContentPage';
import {PayForm} from '@/components/PayForm';
import {MAX_AMOUNT,MIN_AMOUNT,PRESET_AMOUNTS} from '@/lib/payments';
import {CONTACT_EMAIL,OG_IMAGE} from '@/lib/site';
import './pay.css';

export const metadata:Metadata={
  title:'Pay or support Veyra',
  description:'Pay for a FlightCoders project or say thank you for Veyra and its free apps. Card, UPI and wallets, with a receipt by email.',
  alternates:{canonical:'/pay'},
  openGraph:{images:[OG_IMAGE],url:'/pay',title:'Pay or support Veyra'},
};

export default function Pay(){
  return <ContentPage path="/pay" crumb="Pay" kicker="PAY" title="Pay us, or say thanks."
    intro="Paying for a project, or just like what we make? Choose any amount. Every payment helps keep Veyra and its apps free.">

    <section className="content-section pay-layout">
      <div className="pay-card"><PayForm presets={PRESET_AMOUNTS} min={MIN_AMOUNT} max={MAX_AMOUNT}/></div>
      <ul className="pay-points">
        <li><CreditCard/><div><h3>Card, UPI or wallet</h3><p>Pay with a credit or debit card, UPI from India, or Apple Pay, wherever you are.</p></div></li>
        <li><Receipt/><div><h3>A proper receipt</h3><p>Dodo Payments, our payment partner, emails you a receipt with tax shown, ready for your accounts.</p></div></li>
        <li><Globe2/><div><h3>Your local currency</h3><p>Prices are set in US dollars, and checkout can show the amount in your own currency.</p></div></li>
      </ul>
    </section>

    <section className="content-section">
      <header><span>QUESTIONS</span><h2>Before you pay</h2>
        <p>Paying a quote or invoice from us? Enter its exact amount and put the invoice or project name in &ldquo;What is this for?&rdquo;. For amounts over ${MAX_AMOUNT.toLocaleString('en-US')}, or to ask for a refund, email <a href={`mailto:${CONTACT_EMAIL}?subject=Payment`}>{CONTACT_EMAIL}</a>. Want to build something with us first? <Link href="/flightcoders">Tell us about your project</Link>.</p>
      </header>
    </section>
  </ContentPage>;
}
