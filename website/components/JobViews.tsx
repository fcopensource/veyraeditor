import Link from 'next/link';
import {Briefcase,Clock,MapPin,Wallet} from 'lucide-react';
import {isOpen,jobPath,jobPlace,jobSalary,type Job} from '@/lib/jobs';
import {JOB_TYPES,LEVELS,descriptionBlocks,labelOf} from '@/lib/jobs-shared';

const posted=(iso:string|null)=>{
  if(!iso) return '';
  const days=Math.floor((Date.now()-new Date(iso).getTime())/86400000);
  return days<1?'Posted today':days===1?'Posted yesterday':`Posted ${days} days ago`;
};

/** One job in the list on /jobs. */
export function JobCard({job}:{job:Job}){
  const salary=jobSalary(job);
  return <Link className="job-card" href={jobPath(job)}>
    <div className="job-card-logo" aria-hidden="true">{job.company.slice(0,1).toUpperCase()}</div>
    <div className="job-card-main">
      <h3>{job.title}</h3>
      <p className="job-card-company">{job.company}</p>
      <p className="job-meta"><span><MapPin size={13}/>{jobPlace(job)}</span><span><Briefcase size={13}/>{labelOf(JOB_TYPES,job.jobType)} · {labelOf(LEVELS,job.level)}</span>{salary&&<span><Wallet size={13}/>{salary}</span>}</p>
      {job.tags&&<p className="job-tags">{job.tags.split(', ').map(t=><span key={t}>{t}</span>)}</p>}
    </div>
    <small className="job-card-date"><Clock size={12}/>{posted(job.approvedAt)}</small>
  </Link>;
}

/** The facts at the top of a job page. */
export function JobFacts({job}:{job:Job}){
  const salary=jobSalary(job);
  return <ul className="job-facts">
    <li><MapPin size={15}/>{jobPlace(job)}</li>
    <li><Briefcase size={15}/>{labelOf(JOB_TYPES,job.jobType)} · {labelOf(LEVELS,job.level)}</li>
    {salary&&<li><Wallet size={15}/>{salary}</li>}
    {isOpen(job)&&<li><Clock size={15}/>{posted(job.approvedAt)}</li>}
  </ul>;
}

/** The employer's description, as plain text: blank lines start paragraphs and "- " lines become a list. Never HTML. */
export function JobDescription({text}:{text:string}){
  return <div className="job-description">{descriptionBlocks(text).map(({list,lines},i)=>list
    ?<ul key={i}>{lines.map((l,j)=><li key={j}>{l}</li>)}</ul>
    :<p key={i}>{lines.map((l,j)=><span key={j}>{j>0&&<br/>}{l}</span>)}</p>)}</div>;
}
