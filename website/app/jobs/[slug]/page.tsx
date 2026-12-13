import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound,permanentRedirect} from 'next/navigation';
import {ArrowLeft,ExternalLink,Mail} from 'lucide-react';
import {Nav} from '@/components/Nav';
import {Footer} from '@/components/Footer';
import {Breadcrumbs} from '@/components/Breadcrumbs';
import {JobDescription,JobFacts} from '@/components/JobViews';
import {currentUser} from '@/lib/auth';
import {databaseConfigured} from '@/lib/db';
import {getJob,isOpen,jobPath,jobPostingJsonLd} from '@/lib/jobs';
import '../jobs.css';

export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};

async function load(slug:string){
  if(!databaseConfigured()) return null;
  const id=Number(slug.split('-')[0]);
  return (await getJob(id).catch(error=>{console.error('[jobs] get',error);return null;}))?.job||null;
}

export async function generateMetadata({params}:Props):Promise<Metadata>{
  const job=await load((await params).slug);
  if(!job||job.status==='pending'||job.status==='rejected') return {title:'Job not found',robots:{index:false}};
  return {
    title:`${job.title} at ${job.company}`,
    description:job.description.replace(/\s+/g,' ').slice(0,155),
    alternates:{canonical:jobPath(job)},
    robots:isOpen(job)?undefined:{index:false,follow:true},
    openGraph:{url:jobPath(job),title:`${job.title} at ${job.company}`},
  };
}

export default async function JobPage({params}:Props){
  const {slug}=await params;
  const job=await load(slug);
  if(!job) notFound();
  // Pending and rejected jobs are visible only to the person who posted them.
  if(job.status==='pending'||job.status==='rejected'){const user=await currentUser().catch(()=>null);if(user?.id!==job.userId) notFound();}
  const path=jobPath(job);
  if(`/jobs/${slug}`!==path) permanentRedirect(path);
  const open=isOpen(job);
  return <><Nav/><Breadcrumbs items={[{name:'Jobs',path:'/jobs'},{name:job.title,path}]}/><main className="page-shell job-page">
    {open&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:jobPostingJsonLd(job)}}/>}
    <Link className="job-back" href="/jobs"><ArrowLeft size={14}/>All jobs</Link>
    {job.status==='pending'&&<p className="job-banner">Only you can see this: the job is waiting for review. We&apos;ll email you when it&apos;s live.</p>}
    {job.status==='rejected'&&<p className="job-banner">Only you can see this: the job was not published. Reply to our email if you have questions.</p>}
    {!open&&(job.status==='approved'||job.status==='closed')&&<p className="job-banner">This job is closed and no longer accepts applications. <Link href="/jobs">See open jobs</Link></p>}
    <header className="job-head">
      <span>{job.company}</span>
      <h1>{job.title}</h1>
      <JobFacts job={job}/>
      {job.tags&&<p className="job-tags">{job.tags.split(', ').map(t=><span key={t}>{t}</span>)}</p>}
    </header>
    <div className="job-layout">
      <article><JobDescription text={job.description}/></article>
      <aside className="job-apply">
        <h2>Apply</h2>
        {open?<>
          {job.applyUrl&&<a className="primary" href={job.applyUrl} target="_blank" rel="nofollow ugc noopener">Apply on the company site <ExternalLink size={14}/></a>}
          {job.applyEmail&&<a className="secondary" href={`mailto:${job.applyEmail}?subject=${encodeURIComponent('Application: '+job.title)}`} rel="nofollow"><Mail size={14}/>Apply by email</a>}
          <p>You apply directly with {job.company}. Veyra never asks you to pay and doesn&apos;t see your application.</p>
        </>:<p>Applications are closed.</p>}
        {job.companyUrl&&<p><a href={job.companyUrl} target="_blank" rel="nofollow ugc noopener">About {job.company} <ExternalLink size={12}/></a></p>}
        <p className="job-report">Something wrong with this job? <Link href="/contact">Report it</Link>.</p>
      </aside>
    </div>
  </main><Footer/></>;
}
