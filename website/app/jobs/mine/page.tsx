import type {Metadata} from 'next';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {Plus} from 'lucide-react';
import {ContentPage} from '@/components/ContentPage';
import {CloseJobButton} from '@/components/JobButtons';
import {currentUser} from '@/lib/auth';
import {databaseConfigured} from '@/lib/db';
import {isOpen,jobPath,jobPlace,jobsByUser,type Job} from '@/lib/jobs';
import '../jobs.css';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Your jobs',robots:{index:false,follow:false}};

const STATUS:Record<string,string>={pending:'Waiting for review',approved:'Live',rejected:'Not published',closed:'Closed',expired:'Expired'};
const statusOf=(job:Job)=>job.status==='approved'&&!isOpen(job)?'expired':job.status;

export default async function MyJobs(){
  if(!databaseConfigured()) redirect('/jobs');
  const user=await currentUser().catch(()=>null);
  if(!user) redirect('/login?next=/jobs/mine');
  const jobs=await jobsByUser(user.id);
  return <ContentPage path="/jobs/mine" crumb="Your jobs" kicker="VEYRA JOBS" title="Your jobs" intro="Jobs you have posted, and where each one is.">
    <p><Link className="primary" href="/jobs/post"><Plus size={16}/>Post a job</Link></p>
    {jobs.length?<div className="my-jobs">{jobs.map(job=>{const status=statusOf(job);return <div className="my-job" key={job.id}>
      <div><Link href={jobPath(job)}><b>{job.title}</b></Link><small>{job.company} · {jobPlace(job)}</small>
        <small>{status==='approved'&&job.expiresAt?`Open until ${new Date(job.expiresAt).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`:`Posted ${new Date(job.createdAt).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`}</small></div>
      <span className={`job-status ${status}`}>{STATUS[status]}</span>
      {(status==='pending'||status==='approved')&&<CloseJobButton id={job.id}/>}
    </div>;})}</div>:<p className="jobs-note">You haven&apos;t posted any jobs yet.</p>}
  </ContentPage>;
}
