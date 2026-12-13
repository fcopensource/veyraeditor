import {createHash,timingSafeEqual} from 'node:crypto';
import type {Metadata} from 'next';
import Link from 'next/link';
import {ContentPage} from '@/components/ContentPage';
import {ReviewButtons} from '@/components/JobButtons';
import {JobDescription,JobFacts} from '@/components/JobViews';
import {databaseConfigured} from '@/lib/db';
import {getJob,jobPath} from '@/lib/jobs';
import '../jobs.css';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Review a job',robots:{index:false,follow:false}};

/** Opened from the review email. Shows the job; nothing changes until Approve or Reject is clicked. */
export default async function ReviewJob({searchParams}:{searchParams:Promise<{id?:string;token?:string}>}){
  const {id,token=''}=await searchParams;
  const found=databaseConfigured()&&token?await getJob(Number(id)).catch(()=>null):null;
  const valid=!!found&&timingSafeEqual(createHash('sha256').update(token).digest(),Buffer.from(found.reviewTokenHash,'hex'));
  if(!found||!valid) return <ContentPage path="/jobs/review" crumb="Review" kicker="VEYRA JOBS" title="This review link is not valid." intro="Open the link from the newest review email, or check that it was copied in full."><p><Link href="/jobs">Back to jobs</Link></p></ContentPage>;
  const {job}=found;
  return <ContentPage path="/jobs/review" crumb="Review" kicker={`REVIEW JOB #${job.id}`} title={<>{job.title} <small className="job-review-company">at {job.company}</small></>}
    intro={job.status==='pending'?'Check this is a real job from a real company, that the description is clear, and that applicants are not asked to pay.':`This job was already ${job.status}.`}>
    <JobFacts job={job}/>
    <div className="job-review">
      <JobDescription text={job.description}/>
      <p className="job-review-links">Apply link: {job.applyUrl||'—'} · Apply email: {job.applyEmail||'—'} · Company site: {job.companyUrl||'—'}</p>
    </div>
    {job.status==='pending'?<ReviewButtons id={job.id} token={token}/>:<p><Link href={jobPath(job)}>Open the job page</Link></p>}
  </ContentPage>;
}
