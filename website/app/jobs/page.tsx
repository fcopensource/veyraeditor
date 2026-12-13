import type {Metadata} from 'next';
import Link from 'next/link';
import {ArrowRight,Plus,Search} from 'lucide-react';
import {ContentPage} from '@/components/ContentPage';
import {JobCard} from '@/components/JobViews';
import {databaseConfigured} from '@/lib/db';
import {openJobs,type Job} from '@/lib/jobs';
import {JOB_TYPES,LEVELS,WORKPLACES} from '@/lib/jobs-shared';
import {OG_IMAGE} from '@/lib/site';
import './jobs.css';

export const dynamic='force-dynamic';
export const metadata:Metadata={
  title:'Developer jobs: remote and on-site software jobs',
  description:'Software developer jobs from real companies, checked by a person before they go live. Remote, hybrid and on-site roles for web, mobile, backend and Salesforce developers. Posting a job is free.',
  alternates:{canonical:'/jobs'},
  openGraph:{images:[OG_IMAGE],url:'/jobs',title:'Veyra Jobs: developer jobs'},
};

type Params={q?:string;where?:string;type?:string;level?:string};

export default async function Jobs({searchParams}:{searchParams:Promise<Params>}){
  const params=await searchParams;
  let jobs:Job[]=[],failed=!databaseConfigured();
  if(!failed){try{jobs=await openJobs({q:params.q,workplace:params.where,jobType:params.type,level:params.level});}catch(error){console.error('[jobs] list',error);failed=true;}}
  const filtered=!!(params.q||params.where||params.type||params.level);
  return <ContentPage path="/jobs" crumb="Jobs" kicker="VEYRA JOBS" title="Developer jobs, checked by a person."
    intro="Remote, hybrid and on-site jobs for developers, posted by the companies hiring. Every job is reviewed before it goes live, and none ask applicants to pay.">
    <div className="jobs-bar">
      <form className="jobs-filters" action="/jobs" method="get" role="search">
        <label className="jobs-search"><Search size={16}/><input name="q" defaultValue={params.q||''} placeholder="Role, skill, company or city" aria-label="Search jobs" maxLength={60}/></label>
        <select name="where" defaultValue={params.where||''} aria-label="Where"><option value="">Anywhere</option>{WORKPLACES.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
        <select name="type" defaultValue={params.type||''} aria-label="Job type"><option value="">Any type</option>{JOB_TYPES.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
        <select name="level" defaultValue={params.level||''} aria-label="Level"><option value="">Any level</option>{LEVELS.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
        <button className="secondary" type="submit">Search</button>
      </form>
      <Link className="primary" href="/jobs/post"><Plus size={16}/>Post a job</Link>
    </div>

    {failed?<div className="jobs-empty"><h2>Jobs are not available right now.</h2><p>Please try again in a few minutes.</p></div>
    :jobs.length?<>
      <p className="jobs-count">{jobs.length} open {jobs.length===1?'job':'jobs'}{filtered&&<> · <Link href="/jobs">Clear filters</Link></>}</p>
      <div className="jobs-list">{jobs.map(job=><JobCard key={job.id} job={job}/>)}</div>
    </>:<div className="jobs-empty">
      <h2>{filtered?'No jobs match that search.':'No open jobs yet.'}</h2>
      <p>{filtered?<>Try fewer filters, or <Link href="/jobs">see every job</Link>.</>:<>Veyra Jobs is new. Hiring developers? Your job can be the first one here, and posting is free.</>}</p>
      <Link className="primary" href="/jobs/post">Post a job <ArrowRight size={15}/></Link>
    </div>}

    <section className="content-section jobs-how">
      <header><span>FOR EMPLOYERS</span><h2>How posting works</h2></header>
      <div className="cards">
        <div className="card"><h3>1. Post for free</h3><p>Log in with a free Veyra account and describe the job: what the work is, where, the pay and how to apply.</p></div>
        <div className="card"><h3>2. We check it</h3><p>A person reviews every job, usually within one business day. We publish real openings from real companies only.</p></div>
        <div className="card"><h3>3. It goes live</h3><p>Your job is open for 30 days and can show up in Google&apos;s job search. Close it any time from your jobs page.</p></div>
      </div>
    </section>
    <p className="jobs-note">Applications go straight to the employer: Veyra never asks you to pay and never sees your CV. If a job asks you for money, don&apos;t pay, and <Link href="/contact">tell us</Link> so we can remove it.</p>
  </ContentPage>;
}
