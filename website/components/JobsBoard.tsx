'use client';
import {useMemo,useState} from 'react';
import {ArrowUpRight,Briefcase,Globe2,MapPin,Search,Wallet,X} from 'lucide-react';
import type {Area,Job} from '@/lib/jobs';

const PAGE=30;
function ago(iso:string){
  const days=Math.floor((Date.now()-new Date(iso).getTime())/86_400_000);
  if(!Number.isFinite(days)||days<1)return 'Today';
  if(days===1)return 'Yesterday';
  if(days<30)return `${days} days ago`;
  const months=Math.floor(days/30);return `${months} month${months>1?'s':''} ago`;
}
const initials=(name:string)=>name.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]!.toUpperCase()).join('')||'?';

export function JobsBoard({jobs,areas}:{jobs:Job[];areas:readonly Area[]}){
  const [query,setQuery]=useState('');
  const [area,setArea]=useState<Area|null>(null);
  const [remoteOnly,setRemoteOnly]=useState(false);
  const [shown,setShown]=useState(PAGE);
  const counts=useMemo(()=>Object.fromEntries(areas.map(a=>[a,jobs.filter(j=>j.area===a).length])),[jobs,areas]);
  const words=query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches=jobs.filter(j=>(!area||j.area===area)&&(!remoteOnly||j.remote)&&words.every(w=>`${j.title} ${j.company} ${j.location} ${j.tags.join(' ')}`.toLowerCase().includes(w)));
  const reset=()=>{setQuery('');setArea(null);setRemoteOnly(false);setShown(PAGE);};

  return <section className="jobs-board" aria-label="Developer jobs">
    <div className="jobs-tools">
      <label className="jobs-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setShown(PAGE);}} placeholder="Search title, company, skill or country" aria-label="Search jobs"/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery('')}><X size={14}/></button>}</label>
      <label className="jobs-remote"><input type="checkbox" checked={remoteOnly} onChange={e=>{setRemoteOnly(e.target.checked);setShown(PAGE);}}/><span aria-hidden="true"/>Remote only</label>
    </div>
    <div className="jobs-areas" role="group" aria-label="Filter by area">
      <button type="button" className={!area?'on':''} onClick={()=>{setArea(null);setShown(PAGE);}}>All <small>{jobs.length}</small></button>
      {areas.filter(a=>counts[a]).map(a=><button type="button" key={a} className={area===a?'on':''} onClick={()=>{setArea(area===a?null:a);setShown(PAGE);}}>{a} <small>{counts[a]}</small></button>)}
    </div>
    <p className="jobs-found" aria-live="polite">{matches.length} {matches.length===1?'job':'jobs'}{area&&<> in {area}</>}{remoteOnly&&<>, remote</>}{query&&<> for “{query}”</>}{(area||remoteOnly||query)&&<> · <button type="button" onClick={reset}>Show all</button></>}</p>
    {matches.length===0?<div className="jobs-empty"><Briefcase size={22}/><h3>No jobs match yet.</h3><p>Try another word or area. New jobs arrive several times a day.</p></div>
    :<ul className="jobs-list">{matches.slice(0,shown).map(job=><li key={job.id} className="job-card">
      <div className="job-logo" aria-hidden="true">{job.logo?<img src={job.logo} alt="" loading="lazy" referrerPolicy="no-referrer" onError={e=>{(e.currentTarget as HTMLImageElement).style.display='none';}}/>:null}<span>{initials(job.company)}</span></div>
      <div className="job-main">
        <div className="job-top"><em>{job.area}</em><time dateTime={job.posted}>{ago(job.posted)}</time></div>
        <h3><a href={job.url} target="_blank" rel="nofollow noopener noreferrer">{job.title}</a></h3>
        <p className="job-company">{job.company}</p>
        <div className="job-meta">
          <span>{job.remote?<Globe2 size={13}/>:<MapPin size={13}/>}{job.remote?`Remote · ${job.location}`:job.location}</span>
          {job.type&&<span><Briefcase size={13}/>{job.type}</span>}
          {job.salary&&<span><Wallet size={13}/>{job.salary}</span>}
        </div>
        {job.tags.length>0&&<div className="job-tags">{job.tags.slice(0,5).map(t=><span key={t}>{t}</span>)}</div>}
      </div>
      <div className="job-apply">
        <a className="primary" href={job.url} target="_blank" rel="nofollow noopener noreferrer">Apply <ArrowUpRight size={14}/></a>
        <a className="job-source" href={job.source==='Remotive'?'https://remotive.com':'https://www.arbeitnow.com'} target="_blank" rel="noopener noreferrer">via {job.source}</a>
      </div>
    </li>)}</ul>}
    {shown<matches.length&&<button type="button" className="jobs-more" onClick={()=>setShown(shown+PAGE)}>Show more jobs ({matches.length-shown} more)</button>}
  </section>;
}
