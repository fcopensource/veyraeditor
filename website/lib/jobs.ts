/* Developer jobs for /jobs, from two public job feeds:
     Remotive   https://remotive.com/api/remote-jobs   remote jobs worldwide. Its terms: credit Remotive, link back to
                the job on Remotive, fetch at most ~4 times a day, don't gate listings behind sign-up, and don't
                pass the jobs on to Google Jobs or other job sites (so no JobPosting structured data here).
     Arbeitnow  https://www.arbeitnow.com/api/job-board-api   mostly Europe; we keep only developer roles.
   Both are fetched on the server and cached for 6 hours (4 times a day). Applying always happens on the source site. */

export type Job={
  id:string; title:string; company:string; logo:string; url:string; location:string; remote:boolean;
  type:string; salary:string; tags:string[]; posted:string; source:'Remotive'|'Arbeitnow'; area:Area;
};
export const AREAS=['Salesforce','AI & Data','Frontend','Backend','Full-stack','Mobile','DevOps & Cloud','Security','QA & Testing','Other dev'] as const;
export type Area=typeof AREAS[number];

const REVALIDATE=21_600;
const clean=(text:unknown)=>String(text??'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#0?39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();

/** A developer role or not, and which area: from the title first, then the tags. */
const RULES:[Area,RegExp][]=[
  ['Salesforce',/salesforce|apex|lwc|lightning|sfdc|mulesoft|tableau crm/i],
  ['AI & Data',/\b(ai|ml|llm|machine learning|deep learning|data (scientist|engineer|analyst)|analytics engineer|nlp|computer vision|mlops)\b/i],
  ['Mobile',/\b(ios|android|mobile|flutter|react native|swift|kotlin)\b/i],
  ['DevOps & Cloud',/devops|\bsre\b|site reliability|platform engineer|cloud engineer|infrastructure|kubernetes|aws engineer|azure engineer/i],
  ['Security',/security|penetration|appsec|devsecops/i],
  ['QA & Testing',/\b(qa|quality assurance|test(ing)? (automation|engineer)|sdet)\b/i],
  ['Full-stack',/full[\s-]?stack/i],
  ['Frontend',/front[\s-]?end|react|vue|angular|ui engineer|web developer/i],
  ['Backend',/back[\s-]?end|golang|\bgo developer|java\b|python|node\.?js|ruby|rails|php|laravel|\.net|c#|rust|scala|elixir|api engineer/i],
];
const DEV=/developer|engineer|programmer|software|entwickler|devops|\bsre\b|architect|data scientist|salesforce|frontend|backend|full[\s-]?stack|mobile|\bqa\b|tester/i;
const NOT_DEV=/sales (manager|representative|executive)|account executive|recruit|marketing|influencer|customer success|kundenberater|vertrieb|buchhalt|accountant|nurse|driver|lager/i;

function areaOf(title:string,tags:string[]):Area|null{
  if(NOT_DEV.test(title)&&!/salesforce (developer|engineer|architect|admin)/i.test(title))return null;
  const text=`${title} ${tags.join(' ')}`;
  if(!DEV.test(text))return null;
  for(const [area,rule] of RULES) if(rule.test(title)) return area;
  for(const [area,rule] of RULES) if(rule.test(tags.join(' '))) return area;
  return 'Other dev';
}

type RemotiveJob={id:number;url:string;title:string;company_name:string;company_logo?:string;category:string;tags?:string[];job_type?:string;publication_date:string;candidate_required_location?:string;salary?:string};
async function remotive():Promise<Job[]>{
  const response=await fetch('https://remotive.com/api/remote-jobs',{next:{revalidate:REVALIDATE},signal:AbortSignal.timeout(15_000)});
  if(!response.ok)throw new Error(`Remotive ${response.status}`);
  const data=await response.json() as {jobs?:RemotiveJob[]};
  return (data.jobs||[]).flatMap(job=>{
    const title=clean(job.title),tags=(job.tags||[]).map(clean).filter(Boolean).slice(0,6);
    const devCategory=/software|data|devops|qa|ai|machine/i.test(job.category);
    const area=areaOf(title,tags)??(devCategory?'Other dev':null);
    if(!area)return [];
    return [{id:`r${job.id}`,title,company:clean(job.company_name),logo:job.company_logo||'',url:job.url,location:clean(job.candidate_required_location)||'Worldwide',
      remote:true,type:clean(job.job_type).replace(/_/g,' '),salary:clean(job.salary),tags,posted:job.publication_date,source:'Remotive' as const,area}];
  });
}

type ArbeitnowJob={slug:string;company_name:string;title:string;remote:boolean;url:string;tags?:string[];job_types?:string[];location:string;created_at:number};
async function arbeitnow():Promise<Job[]>{
  const response=await fetch('https://www.arbeitnow.com/api/job-board-api',{next:{revalidate:REVALIDATE},signal:AbortSignal.timeout(15_000)});
  if(!response.ok)throw new Error(`Arbeitnow ${response.status}`);
  const data=await response.json() as {data?:ArbeitnowJob[]};
  return (data.data||[]).flatMap(job=>{
    const title=clean(job.title),tags=(job.tags||[]).map(clean).filter(Boolean).slice(0,6);
    const area=areaOf(title,tags);
    if(!area)return [];
    return [{id:`a${job.slug}`,title,company:clean(job.company_name),logo:'',url:job.url,location:clean(job.location)||'Europe',remote:Boolean(job.remote),
      type:(job.job_types||[]).map(clean).find(t=>/full|part|contract|intern|freelance/i.test(t))||'',salary:'',tags,
      posted:new Date(job.created_at*1000).toISOString(),source:'Arbeitnow' as const,area}];
  });
}

// The page around this regenerates more often than the feeds should be asked (the site menu refreshes every few
// minutes), and Arbeitnow's 3 MB answer is too big for Next's fetch cache. So each feed's result is also kept in
// memory for 6 hours; a feed that fails keeps its last good result.
const memo=globalThis as unknown as {veyraJobs?:Record<string,{at:number;jobs:Job[]}>};
async function cached(name:string,load:()=>Promise<Job[]>):Promise<Job[]>{
  const store=memo.veyraJobs??={};
  const hit=store[name];
  if(hit&&Date.now()-hit.at<REVALIDATE*1000)return hit.jobs;
  try{const jobs=await load();store[name]={at:Date.now(),jobs};return jobs;}
  catch(error){if(hit)return hit.jobs;throw error;}
}

/** Every developer job from both feeds, newest first. A feed that fails is skipped; the page says which ones loaded. */
export async function developerJobs():Promise<{jobs:Job[];sources:string[];updated:string}>{
  const results=await Promise.allSettled([cached('remotive',remotive),cached('arbeitnow',arbeitnow)]);
  const sources:string[]=[];
  const jobs:Job[]=[];
  results.forEach((result,i)=>{
    if(result.status==='fulfilled'){sources.push(i===0?'Remotive':'Arbeitnow');jobs.push(...result.value);}
    else console.error('[jobs] feed failed',i===0?'Remotive':'Arbeitnow',result.reason);
  });
  const seen=new Set<string>();
  const unique=jobs.filter(job=>{const key=`${job.title}|${job.company}`.toLowerCase();if(seen.has(key))return false;seen.add(key);return true;});
  unique.sort((a,b)=>b.posted.localeCompare(a.posted));
  const at=Object.values(memo.veyraJobs??{}).map(entry=>entry.at);
  return {jobs:unique.slice(0,240),sources,updated:new Date(at.length?Math.min(...at):Date.now()).toISOString()};
}
