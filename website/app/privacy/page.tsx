import type {Metadata} from 'next';
import {Nav} from '@/components/Nav';import {Footer} from '@/components/Footer';

export const metadata:Metadata={title:'Privacy Policy',description:'How Veyra handles your data: your code stays on your machine, the app has no telemetry, accounts store only your name and email, and how ads on this website use cookies.',alternates:{canonical:'/privacy'}};

export default function Privacy(){
  return <><Nav/><main className="page-shell"><article className="legal">
    <div className="page-head"><span>LEGAL</span><h1>Privacy Policy</h1><p>Last updated 12 December 2026</p></div>
    <p>Veyra is built to be local-first. This policy explains what the website and the Veyra Studio app collect, and what they deliberately do not.</p>
    <h2>Your code stays on your machine</h2>
    <p>Veyra Studio works directly on files on your computer. Veyra Studio itself has no telemetry. Since version 0.12, it includes an optional Claude Code panel: when you send Claude a message, your message and the files Claude reads go directly to Anthropic under your own Claude account and Anthropic&apos;s terms, not through our servers. Nothing is sent unless you use it. In versions before 0.11, code left your computer only when you sent a message to Veyra AI, and then only your message and the code you attached passed through our server to the AI provider. We don&apos;t store or analyse that code.</p>
    <h2>The desktop app</h2>
    <ul>
      <li><strong>Update checks:</strong> the app periodically asks for the latest version from GitHub Releases or veyraeditor.com. The request includes your app version, operating system and processor type, which are needed to choose the right download. It contains nothing that identifies you.</li>
      <li><strong>AI features:</strong> Veyra Studio 0.11 and later has none. Versions before 0.11 included Veyra AI: when you used it, your messages and only the code you explicitly attached were sent to veyraeditor.com, which forwarded them to its AI provider to answer. Nothing was sent until you sent a message.</li>
      <li><strong>Veyra account sign-in:</strong> signing in is optional. When you sign in, the app keeps a sign-in token in a private file in Veyra's app data folder on your computer. You can sign out anytime.</li>
      <li><strong>Support Veyra:</strong> the optional Support button opens Buy Me a Coffee or Stripe in your browser. Payments happen on their pages; the app never sees your card details.</li>
      <li>The app has no analytics or telemetry.</li>
    </ul>
    <h2>Accounts on this website</h2>
    <ul>
      <li>If you create an account we store your <strong>name, email address and a securely hashed password</strong> (scrypt) in our own database at our hosting provider. We never store your password itself.</li>
      <li>If you use Veyra AI we store <strong>how many requests and tokens your account has used</strong>, to apply the free request limit. We don&apos;t store your messages or code.</li>
      <li>We use your email only for account messages such as password resets and, rarely, important product news. We never sell or share it.</li>
      <li>We set an essential cookie to keep you signed in. Advertising cookies on this website are explained below.</li>
    </ul>
    <h2>Advertising on this website</h2>
    <p>Articles and pages on veyraeditor.com may show ads served by <strong>Google AdSense</strong>. Ads help pay for the free tools and guides on this site. Ads appear only on the website, never inside Veyra Studio or our other apps, and never on sign-in or account pages.</p>
    <ul>
      <li>Third-party vendors, including Google, use cookies to serve ads based on your previous visits to this website or other websites.</li>
      <li>Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the Internet.</li>
      <li>You can opt out of personalised advertising in Google&apos;s <a href="https://adssettings.google.com">Ads Settings</a>, or opt out of some third-party vendors&apos; use of cookies for personalised advertising at <a href="https://www.aboutads.info/choices/">aboutads.info</a>.</li>
      <li>Learn how Google uses information from sites that use its services: <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a>.</li>
      <li>Visitors in the European Economic Area, the UK and Switzerland are asked for consent before personalised ads are shown.</li>
    </ul>
    <h2>Your choices</h2>
    <p>You can use Veyra without an account. You can delete your account and all its data at any time from your <a href="/dashboard">dashboard</a>.</p>
    <h2>Contact</h2>
    <p>Questions about privacy: email <a href="mailto:hire@flightcoders.com?subject=Veyra%20privacy">hire@flightcoders.com</a> or see the <a href="/contact">contact page</a>.</p>
  </article></main><Footer/></>;
}
