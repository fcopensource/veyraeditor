import type {Metadata} from 'next';
import Link from 'next/link';
import {Nav} from '@/components/Nav';import {Footer} from '@/components/Footer';

export const metadata:Metadata={
  title:'Salesforce Studio Privacy Policy',
  description:'How the Salesforce Studio browser extension handles your data: your org\'s code goes only to your org, and to Veyra AI only when you ask it a question. No analytics, nothing stored on our servers.',
  alternates:{canonical:'/salesforce-studio/privacy'},
};

export default function SalesforceStudioPrivacy(){
  return <><Nav/><main className="page-shell"><article className="legal">
    <div className="page-head"><span>LEGAL</span><h1>Salesforce Studio Privacy Policy</h1><p>Last updated 25 December 2026</p></div>
    <p>Salesforce Studio is a browser extension for Chrome, Microsoft Edge, Firefox and Safari, made by Veyra / Flightcoders. It lets you edit and save code in Salesforce orgs you are allowed to access. This policy explains what the extension handles and what it does not.</p>
    <h2>What we receive, and what we don&apos;t</h2>
    <p>Salesforce Studio has no account and no analytics or telemetry. We never receive your Salesforce session, your credentials or your org&apos;s records. The only time any of your code leaves your browser for somewhere other than your own org is when you ask Veyra AI a question, as described below.</p>
    <h2>What the extension uses, and why</h2>
    <ul>
      <li><strong>Your Salesforce sign-in.</strong> To connect without a separate login, the extension uses the Salesforce session already in your browser for the org you choose. It sends that session only to that org&apos;s own Salesforce address, to load and save your code. It never writes the session to storage and never sends it anywhere else.</li>
      <li><strong>Your org&apos;s code.</strong> The extension loads Lightning web components, Aura, Apex and Visualforce source from your org so you can edit it, and sends your changes back to the same org when you save.</li>
      <li><strong>Optional OAuth sign-in.</strong> If you connect with your own Salesforce OAuth app instead, the access token Salesforce issues is kept in the browser&apos;s session storage, which is cleared when you close the browser.</li>
      <li><strong>Veyra AI, only when you ask.</strong> When you send Veyra AI a question, the extension sends your question, the file open in the editor (with your selection and its errors) and, while <em>Whole org</em> is on, a list of your org&apos;s components with the code of the files related to your question, to Veyra&apos;s server at veyraeditor.com. The server passes it to Anthropic&apos;s Claude to write the answer and sends the answer back. We don&apos;t store your questions, code or answers; your IP address is used only in memory to apply usage limits. Anthropic processes the request under its commercial API terms. Your Salesforce session is never sent. Nothing is sent until you ask, and you can turn off <em>Whole org</em> to send only the open file.</li>
    </ul>
    <h2>What stays in your browser</h2>
    <ul>
      <li>Drafts of files you edit, kept per org so a closed tab never loses work.</li>
      <li>Records of deployments in progress, so they can be resumed.</li>
      <li>Your settings: which org you chose, editor preferences, whether Whole org is on for Veyra AI, and an OAuth Consumer Key if you enter one.</li>
    </ul>
    <p>This data stays on your computer in the browser&apos;s own extension storage. It is removed when you clear the extension&apos;s data or uninstall it.</p>
    <h2>Permissions</h2>
    <ul>
      <li><strong>Cookies:</strong> to use the Salesforce sign-in you already have, as described above.</li>
      <li><strong>Storage:</strong> to keep your drafts and settings in your browser.</li>
      <li><strong>Identity:</strong> only for the optional OAuth sign-in.</li>
      <li><strong>Access to Salesforce sites:</strong> to recognise which org a Salesforce tab belongs to and to work with that org.</li>

    </ul>
    <h2>Sharing</h2>
    <p>We do not sell or share any data. The only data we pass on is what you send to Veyra AI, which goes to Anthropic solely to answer your question. Salesforce processes your org&apos;s data under your agreement with Salesforce.</p>
    <h2>Changes</h2>
    <p>If this policy changes, we update this page and the date above.</p>
    <h2>Contact</h2>
    <p>Questions about privacy: see <Link href="/about#contact">Contact</Link> or open an issue at <a href="https://github.com/fcopensource/salesforce-studio-releases/issues">github.com/fcopensource/salesforce-studio-releases/issues</a>.</p>
    <p>Salesforce Studio is not affiliated with or endorsed by Salesforce, Inc. Salesforce is a trademark of Salesforce, Inc.</p>
  </article></main><Footer/></>;
}
