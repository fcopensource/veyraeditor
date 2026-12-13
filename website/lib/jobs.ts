import 'server-only';
import type {RowDataPacket} from 'mysql2';
import {query} from './db';
import {JOB_DAYS,JOB_TYPES,LEVELS,WORKPLACES,descriptionBlocks,labelOf,salaryText,slugify,type JobInput} from './jobs-shared';
import {absolute} from './site';

/* Developer jobs: reading and writing the jobs table. A job is "pending" until reviewed, then "approved" (open for
   JOB_DAYS days) or "rejected"; the employer can "close" it early. Only open jobs are public. */

export type JobStatus='pending'|'approved'|'rejected'|'closed';
export const JOB_STATUSES:JobStatus[]=['pending','approved','rejected','closed'];
export type Job=JobInput&{id:number;userId:number;status:JobStatus;createdAt:string;approvedAt:string|null;expiresAt:string|null};

type Row=RowDataPacket&{id:number;user_id:number;status:JobStatus;title:string;company:string;company_url:string;workplace:string;job_type:string;level:string;
  city:string;country:string;salary_min:number|null;salary_max:number|null;currency:string;period:string;tags:string;description:string;
  apply_url:string;apply_email:string;review_token_hash:string;created_at:Date;approved_at:Date|null;expires_at:Date|null};
const toJob=(r:Row):Job=>({id:Number(r.id),userId:Number(r.user_id),status:r.status,title:r.title,company:r.company,companyUrl:r.company_url,
  workplace:r.workplace,jobType:r.job_type,level:r.level,city:r.city,country:r.country,
  salaryMin:r.salary_min===null?null:Number(r.salary_min),salaryMax:r.salary_max===null?null:Number(r.salary_max),currency:r.currency,period:r.period,
  tags:r.tags,description:r.description,applyUrl:r.apply_url,applyEmail:r.apply_email,
  createdAt:r.created_at.toISOString(),approvedAt:r.approved_at?.toISOString()??null,expiresAt:r.expires_at?.toISOString()??null});

export const jobPath=(job:Pick<Job,'id'|'title'|'company'>)=>`/jobs/${job.id}-${slugify(`${job.title} at ${job.company}`)}`;
export const isOpen=(job:Job)=>job.status==='approved'&&!!job.expiresAt&&new Date(job.expiresAt).getTime()>Date.now();
export const jobPlace=(job:Pick<Job,'workplace'|'city'|'country'>)=>job.workplace==='remote'?`Remote · ${job.country}`:`${job.city}, ${job.country}${job.workplace==='hybrid'?' · Hybrid':''}`;
export const jobSalary=(job:Job)=>salaryText(job.salaryMin,job.salaryMax,job.currency,job.period);

export type JobFilters={q?:string;workplace?:string;jobType?:string;level?:string};
/** Open jobs, newest first, narrowed by the filters on /jobs. */
export async function openJobs(filters:JobFilters={},limit=100){
  const where=["status='approved'",'expires_at>UTC_TIMESTAMP()'],params:(string|number)[]=[];
  if(filters.workplace&&WORKPLACES.some(([k])=>k===filters.workplace)){where.push('workplace=?');params.push(filters.workplace);}
  if(filters.jobType&&JOB_TYPES.some(([k])=>k===filters.jobType)){where.push('job_type=?');params.push(filters.jobType);}
  if(filters.level&&LEVELS.some(([k])=>k===filters.level)){where.push('level=?');params.push(filters.level);}
  const q=(filters.q||'').trim().slice(0,60);
  if(q){where.push('(title LIKE ? OR company LIKE ? OR tags LIKE ? OR city LIKE ? OR country LIKE ?)');const like=`%${q.replace(/[%_\\]/g,'\\$&')}%`;params.push(like,like,like,like,like);}
  const rows=await query<Row[]>(`SELECT * FROM jobs WHERE ${where.join(' AND ')} ORDER BY approved_at DESC LIMIT ${Math.min(200,Math.max(1,Math.floor(limit)))}`,params);
  return rows.map(toJob);
}
export async function getJob(id:number){
  if(!Number.isInteger(id)||id<=0) return null;
  const rows=await query<Row[]>('SELECT * FROM jobs WHERE id=?',[id]);
  return rows[0]?{job:toJob(rows[0]),reviewTokenHash:rows[0].review_token_hash}:null;
}
export async function jobsByUser(userId:number){
  return (await query<Row[]>('SELECT * FROM jobs WHERE user_id=? ORDER BY created_at DESC LIMIT 100',[userId])).map(toJob);
}
export async function createJob(userId:number,job:JobInput,reviewTokenHash:string){
  const result=await query<{insertId:number}>(`INSERT INTO jobs (user_id,title,company,company_url,workplace,job_type,level,city,country,salary_min,salary_max,currency,period,tags,description,apply_url,apply_email,review_token_hash)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [userId,job.title,job.company,job.companyUrl,job.workplace,job.jobType,job.level,job.city,job.country,job.salaryMin,job.salaryMax,job.currency,job.period,job.tags,job.description,job.applyUrl,job.applyEmail,reviewTokenHash]);
  return Number(result.insertId);
}
/** Approving opens the job for JOB_DAYS days from now; the other statuses just change it. */
export async function setJobStatus(id:number,status:JobStatus){
  if(status==='approved') await query(`UPDATE jobs SET status='approved',approved_at=UTC_TIMESTAMP(),expires_at=UTC_TIMESTAMP()+INTERVAL ${JOB_DAYS} DAY WHERE id=?`,[id]);
  else await query('UPDATE jobs SET status=? WHERE id=?',[status,id]);
}
export async function closeOwnJob(id:number,userId:number){
  const result=await query<{affectedRows:number}>("UPDATE jobs SET status='closed' WHERE id=? AND user_id=? AND status IN ('pending','approved')",[id,userId]);
  return Number(result.affectedRows)>0;
}

const escapeHtml=(text:string)=>text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** The description as simple HTML for Google: paragraphs, and "- " lines as a list. */
export function descriptionHtml(text:string){
  return descriptionBlocks(text).map(({list,lines})=>list
    ?`<ul>${lines.map(l=>`<li>${escapeHtml(l)}</li>`).join('')}</ul>`
    :`<p>${lines.map(escapeHtml).join('<br>')}</p>`).join('');
}
const EMPLOYMENT:Record<string,string>={full_time:'FULL_TIME',part_time:'PART_TIME',contract:'CONTRACTOR',internship:'INTERN'};
/** schema.org JobPosting, so open jobs can appear in Google's job search. */
export function jobPostingJsonLd(job:Job){
  const data:Record<string,unknown>={
    '@context':'https://schema.org','@type':'JobPosting',
    title:job.title,description:descriptionHtml(job.description),
    datePosted:job.approvedAt,validThrough:job.expiresAt,employmentType:EMPLOYMENT[job.jobType],
    hiringOrganization:{'@type':'Organization',name:job.company,...(job.companyUrl?{sameAs:job.companyUrl}:{})},
    identifier:{'@type':'PropertyValue',name:'Veyra Jobs',value:String(job.id)},
    url:absolute(jobPath(job)),directApply:false,
  };
  if(job.workplace==='remote'){data.jobLocationType='TELECOMMUTE';data.applicantLocationRequirements={'@type':'Country',name:job.country};}
  else data.jobLocation={'@type':'Place',address:{'@type':'PostalAddress',addressLocality:job.city,addressCountry:job.country}};
  if(job.salaryMin!==null||job.salaryMax!==null) data.baseSalary={'@type':'MonetaryAmount',currency:job.currency,
    value:{'@type':'QuantitativeValue',...(job.salaryMin!==null?{minValue:job.salaryMin}:{}),...(job.salaryMax!==null?{maxValue:job.salaryMax}:{}),unitText:job.period.toUpperCase()}};
  return JSON.stringify(data).replace(/</g,'\\u003c');
}
