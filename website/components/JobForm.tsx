'use client';
import {useState,type FormEvent} from 'react';
import Link from 'next/link';
import {ArrowRight,CheckCircle2,LoaderCircle} from 'lucide-react';
import {CURRENCIES,JOB_TYPES,LEVELS,PERIODS,WORKPLACES} from '@/lib/jobs-shared';

/** The "Post a job" form. Posts to /api/jobs; the answers stay put if sending fails. */
export function JobForm({company=''}:{company?:string}){
  const [state,setState]=useState<'idle'|'sending'|'sent'>('idle');
  const [error,setError]=useState<{message:string;field?:string}|null>(null);
  const [workplace,setWorkplace]=useState('remote');

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(state==='sending')return;
    const form=new FormData(event.currentTarget);
    const data={...Object.fromEntries(form.entries()),confirm:form.get('confirm')==='on'};
    setState('sending');setError(null);
    try{
      const response=await fetch('/api/jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const result=await response.json().catch(()=>({}));
      if(!response.ok){setError({message:result.error||'Something went wrong. Please try again.',field:result.field});setState('idle');
        if(result.field)(document.getElementById('job-'+result.field) as HTMLElement|null)?.focus();return;}
      setState('sent');window.scrollTo({top:0,behavior:'smooth'});
    }catch{setError({message:'We could not reach the server. Check your connection and try again.'});setState('idle');}
  }

  if(state==='sent')return <div className="job-done" role="status">
    <CheckCircle2 size={40}/>
    <h2>Thanks! Your job is waiting for review.</h2>
    <p>A person from our team checks every job, usually within one business day. We&apos;ll email you as soon as it&apos;s live. It then stays open for 30 days.</p>
    <p><Link href="/jobs/mine">See your jobs <ArrowRight size={14}/></Link></p>
  </div>;

  const invalid=(field:string)=>error?.field===field?{'aria-invalid':true,'aria-describedby':'job-error'}:{};
  return <form className="job-form" onSubmit={submit} onChange={()=>{if(error)setError(null);}} noValidate>
    <fieldset><legend>The job</legend>
      <label>Job title<input id="job-title" name="title" required maxLength={100} placeholder="Senior React Developer" {...invalid('title')}/></label>
      <div className="job-row">
        <label>Company<input id="job-company" name="company" required maxLength={100} defaultValue={company} placeholder="Company name" autoComplete="organization" {...invalid('company')}/></label>
        <label><span>Company website <small>(optional)</small></span><input id="job-companyUrl" name="companyUrl" type="url" maxLength={300} placeholder="https://example.com" {...invalid('companyUrl')}/></label>
      </div>
      <div className="job-row three">
        <label>Where<select id="job-workplace" name="workplace" value={workplace} onChange={e=>setWorkplace(e.target.value)} {...invalid('workplace')}>{WORKPLACES.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        <label>Type<select id="job-jobType" name="jobType" defaultValue="full_time" {...invalid('jobType')}>{JOB_TYPES.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        <label>Level<select id="job-level" name="level" defaultValue="mid" {...invalid('level')}>{LEVELS.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      </div>
      <div className="job-row">
        {workplace!=='remote'&&<label>City<input id="job-city" name="city" maxLength={80} placeholder="Bengaluru" {...invalid('city')}/></label>}
        <label>{workplace==='remote'?'Country or region people can work from':'Country'}<input id="job-country" name="country" required maxLength={56} placeholder={workplace==='remote'?'India, or Worldwide':'India'} {...invalid('country')}/></label>
      </div>
    </fieldset>
    <fieldset><legend>Pay <small>(optional, but jobs with a salary get more applicants)</small></legend>
      <div className="job-row four">
        <label>From<input id="job-salaryMin" name="salaryMin" inputMode="numeric" maxLength={12} placeholder="1200000" {...invalid('salaryMin')}/></label>
        <label>To<input id="job-salaryMax" name="salaryMax" inputMode="numeric" maxLength={12} placeholder="1800000" {...invalid('salaryMax')}/></label>
        <label>Currency<select id="job-currency" name="currency" defaultValue="" {...invalid('currency')}><option value="">Choose…</option>{CURRENCIES.map(c=><option key={c}>{c}</option>)}</select></label>
        <label>Per<select id="job-period" name="period" defaultValue="year" {...invalid('period')}>{PERIODS.map(([k,v])=><option key={k} value={k}>{v.replace('per ','')}</option>)}</select></label>
      </div>
    </fieldset>
    <fieldset><legend>Details</legend>
      <label><span>Skills <small>(up to 8, separated by commas)</small></span><input id="job-tags" name="tags" maxLength={250} placeholder="React, TypeScript, Node.js, AWS" {...invalid('tags')}/></label>
      <label><span>Description <small>(at least 200 characters; start a line with &quot;- &quot; for a bullet list)</small></span>
        <textarea id="job-description" name="description" required minLength={200} maxLength={8000} rows={12} placeholder={'What the team does and what you will work on.\n\nWhat we are looking for:\n- 4+ years with React and TypeScript\n- Experience with REST APIs\n\nWhat we offer:\n- Flexible hours\n- Health insurance'} {...invalid('description')}/></label>
    </fieldset>
    <fieldset><legend>How to apply <small>(at least one)</small></legend>
      <div className="job-row">
        <label>Apply link<input id="job-applyUrl" name="applyUrl" type="url" maxLength={500} placeholder="https://careers.example.com/123" {...invalid('applyUrl')}/></label>
        <label>Or email<input id="job-applyEmail" name="applyEmail" type="email" maxLength={254} placeholder="jobs@example.com" {...invalid('applyEmail')}/></label>
      </div>
    </fieldset>
    <label className="job-confirm"><input id="job-confirm" type="checkbox" name="confirm" {...invalid('confirm')}/><span>This is a real, open job at the company above, and applicants will never be asked to pay anything.</span></label>
    {/* Hidden from people; bots fill it in and are ignored. */}
    <label className="job-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
    {error&&<p className="job-error" id="job-error" role="alert">{error.message}</p>}
    <button className="primary job-submit" type="submit" disabled={state==='sending'}>{state==='sending'?<><LoaderCircle size={16} className="spin"/>Sending…</>:<>Send for review<ArrowRight size={16}/></>}</button>
    <p className="job-fine">Posting is free. Every job is checked by a person before it goes live, and stays open for 30 days.</p>
  </form>;
}
