import {createHash,timingSafeEqual} from 'node:crypto';
import type {RowDataPacket} from 'mysql2';
import {NextResponse} from 'next/server';
import {rateLimit,clientIp,siteUrl} from '@/lib/auth';
import {query,withDatabase} from '@/lib/db';
import {getJob,jobPath,setJobStatus} from '@/lib/jobs';
import {mailConfigured,sendJobDecision} from '@/lib/mail';

export const dynamic='force-dynamic';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
const hash=(token:string)=>createHash('sha256').update(token).digest();

/** Approve or reject a pending job with the secret link from the review email. { id, token, action: "approve" | "reject" } */
export const POST=withDatabase(async(request:Request)=>{
  if(!rateLimit('job-review:'+clientIp(request),30,60*60*1000)) return reply({error:'Too many attempts. Try again later.'},429);
  const body=await request.json().catch(()=>({})) as {id?:unknown;token?:unknown;action?:unknown};
  const id=Number(body.id),token=typeof body.token==='string'?body.token:'';
  if(!Number.isInteger(id)||!token||(body.action!=='approve'&&body.action!=='reject')) return reply({error:'This review link is not valid.'},400);
  const found=await getJob(id);
  if(!found||!timingSafeEqual(hash(token),Buffer.from(found.reviewTokenHash,'hex'))) return reply({error:'This review link is not valid.'},404);
  if(found.job.status!=='pending') return reply({error:`This job was already ${found.job.status}.`},409);
  const approved=body.action==='approve';
  await setJobStatus(id,approved?'approved':'rejected');
  if(mailConfigured()){
    const poster=await query<(RowDataPacket&{name:string;email:string})[]>('SELECT name,email FROM users WHERE id=?',[found.job.userId]);
    if(poster[0]) await sendJobDecision(poster[0].email,poster[0].name,found.job,approved,siteUrl(request)+jobPath(found.job)).catch(error=>console.error('[jobs] decision email failed:',error));
  }
  return reply({ok:true,status:approved?'approved':'rejected',path:jobPath(found.job)});
});
