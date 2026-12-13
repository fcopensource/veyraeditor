import type {RowDataPacket} from 'mysql2';
import {authorized,clean,id,json,notFound} from '@/lib/admin-api';
import {query} from '@/lib/db';
import {JOB_STATUSES,setJobStatus,type JobStatus} from '@/lib/jobs';

export const dynamic='force-dynamic';

/** Jobs for the FlightCoders admin panel. ?status= filters; newest first. */
export async function GET(request:Request){
  if(!authorized(request)) return notFound();
  try{
    const status=new URL(request.url).searchParams.get('status');
    const valid=JOB_STATUSES.includes(status as JobStatus);
    const jobs=await query<RowDataPacket[]>(`SELECT j.id,j.status,j.title,j.company,j.company_url,j.workplace,j.job_type,j.level,j.city,j.country,j.salary_min,j.salary_max,j.currency,j.period,
      j.tags,j.description,j.apply_url,j.apply_email,j.created_at,j.approved_at,j.expires_at,u.name AS poster_name,u.email AS poster_email
      FROM jobs j LEFT JOIN users u ON u.id=j.user_id ${valid?'WHERE j.status=?':''} ORDER BY j.created_at DESC LIMIT 300`,valid?[status]:[]);
    const counts=await query<(RowDataPacket&{status:string;n:number})[]>('SELECT status,COUNT(*) n FROM jobs GROUP BY status');
    return json({jobs,counts:Object.fromEntries(counts.map(c=>[c.status,Number(c.n)]))});
  }catch(error){console.error('[admin] jobs',error);return json({error:'Database unavailable'},503);}
}

/** { action: "status", id, status } — approving opens the job for 30 days. */
export async function POST(request:Request){
  if(!authorized(request)) return notFound();
  const body=await request.json().catch(()=>({})) as Record<string,unknown>;
  const job=id(body.id),status=clean(body.status,12) as JobStatus;
  if(!job||body.action!=='status'||!JOB_STATUSES.includes(status)) return json({error:'Send { action: "status", id, status }'},400);
  try{await setJobStatus(job,status);return json({ok:true});}
  catch(error){console.error('[admin] jobs',error);return json({error:'Database unavailable'},503);}
}
