import type {Metadata} from 'next';
import Link from 'next/link';
import {Briefcase,Clock,Globe2,Megaphone,ShieldCheck} from 'lucide-react';
import {Nav} from '@/components/Nav';
import {Footer} from '@/components/Footer';
import {Breadcrumbs} from '@/components/Breadcrumbs';
import {JobsBoard} from '@/components/JobsBoard';
import {AREAS,developerJobs} from '@/lib/jobs';
import {absolute,jsonLd,OG_IMAGE} from '@/lib/site';
import './jobs.css';

// Refreshed 4 times a day, matching how often the job feeds ask to be fetched.
export const revalidate=21600;

export const metadata:Metadata={
  title:'Developer Jobs: Remote Software, Salesforce and AI Jobs',
  description:'Fresh developer jobs updated four times a day: remote software engineering, Salesforce, AI and data, frontend, backend, full-stack, mobile and DevOps roles. Free to browse, apply directly.',
  keywords:['developer jobs','remote developer jobs','software engineer jobs','Salesforce developer jobs','AI engineer jobs','frontend developer jobs','backend developer jobs','full stack developer jobs','DevOps jobs','remote jobs'],
  alternates:{canonical:'/jobs'},
  openGraph:{url:'/jobs',title:'Developer jobs, updated four times a day',description:'Remote software, Salesforce, AI and web jobs. Apply directly.',images:[OG_IMAGE]},
};

const FAQ=[
  {q:'Where do these developer jobs come from?',a:'From two public job boards: Remotive, for remote jobs worldwide, and Arbeitnow, mostly in Europe. We keep only developer roles and sort them by area. Every listing links to the original post.'},
  {q:'How often is the list updated?',a:'Four times a day. Remotive shares its jobs 24 hours after they are first posted, so a listing may already be a day old when it appears here.'},
  {q:'Do I apply on Veyra?',a:'No. Click Apply to open the job on the original board and apply there. Veyra never asks for your CV, email or account to see a job.'},
  {q:'Can I post a job here?',a:'Yes. If you are hiring developers, especially Salesforce, AI or web developers, contact us and we will add your role to the board.'},
];

export default async function Jobs(){
  const {jobs,sources,updated}=await developerJobs();
  const remote=jobs.filter(j=>j.remote).length;
  const companies=new Set(jobs.map(j=>j.company)).size;
  const page={'@context':'https://schema.org','@type':'CollectionPage',name:'Developer jobs',url:absolute('/jobs'),description:metadata.description,isPartOf:{'@id':absolute('/#website')}};
  const faq={'@context':'https://schema.org','@type':'FAQPage',mainEntity:FAQ.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))};
  return <><Nav/><Breadcrumbs items={[{name:'Jobs',path:'/jobs'}]}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(page)}}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(faq)}}/>
    <main className="page-shell jobs-shell"><div className="jobs-wrap">
      <header className="jobs-hero">
        <div className="jobs-glow" aria-hidden="true"/>
        <span className="jobs-kicker"><i/>DEVELOPER JOBS · UPDATED 4× A DAY</span>
        <h1>Find your next<br/><em>developer job.</em></h1>
        <p>Remote and on-site roles in software engineering, Salesforce, AI and data, web and mobile, from trusted job boards. No sign-up: browse, filter and apply directly.</p>
        <div className="jobs-stats">
          <span><b>{jobs.length}</b> open roles</span>
          <span><b>{remote}</b> remote</span>
          <span><b>{companies}</b> companies</span>
          <span><Clock size={13}/>Updated <b><time dateTime={updated}>{new Date(updated).toLocaleString('en',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})} UTC</time></b></span>
        </div>
      </header>

      <JobsBoard jobs={jobs} areas={AREAS}/>

      <section className="jobs-cards">
        <article><Globe2/><h2>Remote first</h2><p>Most roles here let you work from anywhere, or from a list of countries shown on each job.</p></article>
        <article><ShieldCheck/><h2>No sign-up, no tracking</h2><p>See every job without an account. Apply on the original job board, never through us.</p></article>
        <article><Megaphone/><h2>Hiring developers?</h2><p>Post your Salesforce, AI or web role and reach developers who use Veyra every day. <Link href="/contact">Contact us</Link>.</p></article>
      </section>

      <section className="jobs-faq">
        <h2>Questions</h2>
        {FAQ.map(f=><details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </section>

      <p className="jobs-credit"><Briefcase size={13}/>Jobs from <a href="https://remotive.com" target="_blank" rel="noopener noreferrer">Remotive</a> and <a href="https://www.arbeitnow.com" target="_blank" rel="noopener noreferrer">Arbeitnow</a>{sources.length<2&&<> (some listings are temporarily unavailable)</>}. Listings belong to their employers; check each one before applying.</p>
    </div></main><Footer/></>;
}
