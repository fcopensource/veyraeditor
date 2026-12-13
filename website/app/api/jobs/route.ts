import {NextResponse} from 'next/server';
import {clientIp,currentUser,newToken,rateLimit,siteUrl,tokenHash} from '@/lib/auth';
import {databaseConfigured,withDatabase} from '@/lib/db';
import {createJob,jobPlace} from '@/lib/jobs';
import {validateJob} from '@/lib/jobs-shared';
import {jobsInbox,mailConfigured,sendJobReview} from '@/lib/mail';

export const dynamic='force-dynamic';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});

/**
 * A new job from /jobs/post. Only signed-in people can post. It is stored as "pending" and the team is emailed a review
 * link; it stays off the site until someone approves it, so fake or scam jobs never go public on their own.
 */
export const POST=withDatabase(async(request:Request)=>{
  if(!databaseConfigured()) return reply({error:'Posting jobs is not available right now. Please try again later.'},503);
  const user=await currentUser();
  if(!user) return reply({error:'Please log in to post a job.'},401);
  const body=await request.json().catch(()=>null) as Record<string,unknown>|null;
  if(!body) return reply({error:'Please fill in the form.'},400);
  // Hidden from people; only bots fill it in. Pretend it worked so they don't retry.
  if(typeof body.website==='string'&&body.website.trim()) return reply({ok:true});
  const checked=validateJob(body);
  if('error' in checked) return reply({error:checked.error,field:checked.field},400);
  if(!rateLimit('job-user:'+user.id,5,24*60*60*1000)||!rateLimit('job-ip:'+clientIp(request),10,24*60*60*1000)||!rateLimit('job-all',100,24*60*60*1000))
    return reply({error:'You have posted several jobs today. Please wait until tomorrow to post more.'},429);
  const token=newToken();
  const id=await createJob(user.id,checked.job,tokenHash(token));
  const job=checked.job;
  if(mailConfigured()&&jobsInbox().length){
    await sendJobReview({id,title:job.title,company:job.company,place:jobPlace(job),posterName:user.name,posterEmail:user.email,description:job.description,applyUrl:job.applyUrl,applyEmail:job.applyEmail},
      `${siteUrl(request)}/jobs/review?id=${id}&token=${encodeURIComponent(token)}`).catch(error=>console.error('[jobs] review email failed:',error));
  }else console.warn(`[jobs] job #${id} is waiting for review, but no JOBS_EMAIL/LEADS_EMAIL or SMTP is set to send the review link.`);
  return reply({ok:true,id});
});
