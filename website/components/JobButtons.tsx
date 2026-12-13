'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {Check,LoaderCircle,X} from 'lucide-react';

async function post(url:string,body:unknown){
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(result.error||'Something went wrong. Please try again.');
  return result;
}

/** "Close this job" on /jobs/mine. */
export function CloseJobButton({id}:{id:number}){
  const router=useRouter();
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  return <span className="job-close">
    <button className="secondary" disabled={busy} onClick={async()=>{
      if(!confirm('Close this job? It disappears from Veyra Jobs straight away.'))return;
      setBusy(true);setError('');
      try{await post('/api/jobs/close',{id});router.refresh();}catch(e){setError((e as Error).message);}finally{setBusy(false);}
    }}>{busy?<LoaderCircle size={14} className="spin"/>:<X size={14}/>}Close job</button>
    {error&&<small role="alert">{error}</small>}
  </span>;
}

/** Approve / Reject on the review page linked from the review email. */
export function ReviewButtons({id,token}:{id:number;token:string}){
  const [busy,setBusy]=useState(''),[error,setError]=useState(''),[done,setDone]=useState<{status:string;path:string}|null>(null);
  if(done) return <p className="job-reviewed" role="status">{done.status==='approved'
    ?<>Approved. The job is live for 30 days and the poster has been emailed. <Link href={done.path}>Open it</Link></>
    :<>Rejected. The poster has been emailed.</>}</p>;
  const act=async(action:'approve'|'reject')=>{
    setBusy(action);setError('');
    try{setDone(await post('/api/jobs/review',{id,token,action}));}catch(e){setError((e as Error).message);}finally{setBusy('');}
  };
  return <div className="job-review-actions">
    <button className="primary" disabled={!!busy} onClick={()=>act('approve')}>{busy==='approve'?<LoaderCircle size={15} className="spin"/>:<Check size={15}/>}Approve and publish</button>
    <button className="secondary" disabled={!!busy} onClick={()=>act('reject')}>{busy==='reject'?<LoaderCircle size={15} className="spin"/>:<X size={15}/>}Reject</button>
    {error&&<p className="job-error" role="alert">{error}</p>}
  </div>;
}
