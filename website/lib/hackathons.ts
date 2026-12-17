import {readFileSync,readdirSync} from 'node:fs';
import path from 'node:path';
import {marked} from 'marked';

/* The hackathon radar: one Markdown file per listing in content/hackathons/<slug>.md.
     ---
     title: Twilio Voice AI Hackathon     organizer: Twilio
     kind: hackathon | program | contest | perks
     mode: online | in-person | hybrid    location: (optional) city or note
     audience: Students · Everyone · …   prize: $30,000 in cash   prizeUsd: 30000 (optional, for sorting)
     opens: 2027-03-15 (optional)         starts: 2027-01-25 (optional)
     deadline: 2027-01-25 (optional)      deadlineNote: 5:00pm PST (optional)
     when: (optional) text for listings without a fixed deadline, e.g. "Every October"
     url: https://…  (the official page: where people apply)
     checked: 2026-12-13 (the day the details were last checked on the official page)
     summary: one sentence for cards and search results
     tags: AI, Voice (optional)
     ---
   Only real listings, checked on the official page. Once the deadline passes the listing leaves the radar on its own. */

export type Kind='hackathon'|'program'|'contest'|'perks';
export type Mode='online'|'in-person'|'hybrid';
export type Listing={slug:string;title:string;organizer:string;kind:Kind;mode:Mode;location:string;audience:string;prize:string;prizeUsd:number;
  opens:string;starts:string;deadline:string;deadlineNote:string;when:string;url:string;checked:string;summary:string;tags:string[];html:string};
export type Status={state:'open'|'upcoming'|'always'|'closed';daysLeft:number;label:string};

export const KINDS:{id:Kind;label:string;plural:string}[]=[
  {id:'hackathon',label:'Hackathon',plural:'Hackathons'},
  {id:'program',label:'Paid program',plural:'Paid programs'},
  {id:'contest',label:'Contest',plural:'Contests'},
  {id:'perks',label:'Student perks',plural:'Student perks'},
];
export const MODES:{id:Mode;label:string}[]=[{id:'online',label:'Online'},{id:'hybrid',label:'Online + in person'},{id:'in-person',label:'In person'}];
export const kindLabel=(kind:Kind)=>KINDS.find(k=>k.id===kind)?.label||kind;
export const modeLabel=(mode:Mode)=>MODES.find(m=>m.id===mode)?.label||mode;

const DIR=path.join(process.cwd(),'content','hackathons');
const DATE=/^\d{4}-\d{2}-\d{2}$/;

function parse(slug:string,raw:string):Listing{
  const match=raw.replace(/\r\n/g,'\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if(!match) throw new Error(`content/hackathons/${slug}.md needs a --- front-matter header ---`);
  const m:Record<string,string>={};
  for(const line of match[1].split('\n')){const i=line.indexOf(':');if(i>0)m[line.slice(0,i).trim()]=line.slice(i+1).trim();}
  for(const key of ['title','organizer','kind','mode','audience','prize','url','checked','summary']) if(!m[key]) throw new Error(`content/hackathons/${slug}.md is missing "${key}"`);
  if(!KINDS.some(k=>k.id===m.kind)) throw new Error(`content/hackathons/${slug}.md: unknown kind "${m.kind}"`);
  if(!MODES.some(k=>k.id===m.mode)) throw new Error(`content/hackathons/${slug}.md: unknown mode "${m.mode}"`);
  if(!/^https:\/\//.test(m.url)) throw new Error(`content/hackathons/${slug}.md: url must be https`);
  for(const key of ['opens','starts','deadline','checked']) if(m[key]&&!DATE.test(m[key])) throw new Error(`content/hackathons/${slug}.md: ${key} must be YYYY-MM-DD`);
  if(!m.deadline&&!m.when) throw new Error(`content/hackathons/${slug}.md needs a deadline or a "when" line`);
  const renderer=new marked.Renderer();
  renderer.link=({href,title,tokens})=>{
    const inner=marked.Parser.parseInline(tokens);
    const external=/^https?:\/\//.test(href);
    return `<a href="${href}"${title?` title="${title}"`:''}${external?' target="_blank" rel="noopener noreferrer"':''}>${inner}</a>`;
  };
  return {slug,title:m.title,organizer:m.organizer,kind:m.kind as Kind,mode:m.mode as Mode,location:m.location||'',audience:m.audience,prize:m.prize,prizeUsd:Number(m.prizeUsd)||0,
    opens:m.opens||'',starts:m.starts||'',deadline:m.deadline||'',deadlineNote:m.deadlineNote||'',when:m.when||'',url:m.url,checked:m.checked,summary:m.summary,
    tags:(m.tags||'').split(',').map(t=>t.trim()).filter(Boolean),html:marked.parse(match[2],{async:false,gfm:true,renderer}) as string};
}

let cache:Listing[]|null=null;
export function allListings():Listing[]{
  if(cache)return cache;
  cache=readdirSync(DIR).filter(f=>f.endsWith('.md')).map(f=>parse(f.slice(0,-3),readFileSync(path.join(DIR,f),'utf8')));
  return cache;
}
export const getListing=(slug:string)=>allListings().find(l=>l.slug===slug)||null;

const DAY=86400000;
const utc=(date:string)=>Date.parse(date+'T00:00:00Z');
/** Today as YYYY-MM-DD in UTC. A deadline counts as open through the whole of its day. */
export const today=()=>new Date().toISOString().slice(0,10);
export const formatDay=(date:string,year=true)=>new Date(date+'T12:00:00Z').toLocaleDateString('en',{day:'numeric',month:'short',...(year?{year:'numeric'}:{}),timeZone:'UTC'});

export function status(l:Listing,now=today()):Status{
  if(l.deadline&&l.deadline<now) return {state:'closed',daysLeft:-1,label:`Closed ${formatDay(l.deadline)}`};
  if(l.opens&&l.opens>now){const d=Math.round((utc(l.opens)-utc(now))/DAY);return {state:'upcoming',daysLeft:d,label:`Opens ${formatDay(l.opens,false)}`};}
  if(l.deadline){const d=Math.round((utc(l.deadline)-utc(now))/DAY);return {state:'open',daysLeft:d,label:d===0?'Last day':d===1?'1 day left':`${d} days left`};}
  return {state:'always',daysLeft:Infinity,label:'Always on'};
}

/** How much of the application window is left, 0–1, for the countdown bar. Windows without a known start use 60 days. */
export function windowLeft(l:Listing,now=today()):number{
  if(!l.deadline) return 1;
  const end=utc(l.deadline)+DAY,start=utc(l.opens||l.starts||'')||end-60*DAY,t=utc(now);
  return Math.min(1,Math.max(0.03,(end-t)/Math.max(DAY,end-start)));
}

/** Open listings by nearest deadline, then upcoming ones by opening date, then the always-on ones by kind. Closed ones drop off. */
export function radar(now=today()){
  const rows=allListings().map(l=>({l,s:status(l,now)})).filter(r=>r.s.state!=='closed');
  const order:Record<Status['state'],number>={open:0,upcoming:1,always:2,closed:3};
  return rows.sort((a,b)=>order[a.s.state]-order[b.s.state]||a.s.daysLeft-b.s.daysLeft||b.l.prizeUsd-a.l.prizeUsd||a.l.title.localeCompare(b.l.title));
}
