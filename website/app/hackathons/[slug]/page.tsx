import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowUpRight,CalendarClock,Globe2,MapPin,ShieldCheck,Trophy,Users} from 'lucide-react';
import {Nav} from '@/components/Nav';
import {Footer} from '@/components/Footer';
import {Breadcrumbs} from '@/components/Breadcrumbs';
import {ListingCard,urgency} from '@/components/HackathonViews';
import {allListings,formatDay,getListing,kindLabel,modeLabel,radar,status,windowLeft} from '@/lib/hackathons';
import {absolute,jsonLd} from '@/lib/site';
import '../hackathons.css';

type Params={params:Promise<{slug:string}>};
export const revalidate=3600;
export const dynamicParams=false;
export function generateStaticParams(){return allListings().map(l=>({slug:l.slug}));}

export async function generateMetadata({params}:Params):Promise<Metadata>{
  const l=getListing((await params).slug);
  if(!l)return {};
  const closed=status(l).state==='closed';
  const when=l.deadline?` Deadline ${formatDay(l.deadline)}.`:'';
  return {
    title:`${l.title}: ${l.kind==='perks'?'how to get it':'prizes, dates and how to apply'}`.slice(0,70),
    description:`${l.summary}${when} ${l.prize}.`.slice(0,300),
    alternates:{canonical:`/hackathons/${l.slug}`},
    robots:closed?{index:false,follow:true}:undefined,
    openGraph:{url:`/hackathons/${l.slug}`,title:l.title,description:l.summary},
  };
}

export default async function Listing({params}:Params){
  const l=getListing((await params).slug);
  if(!l)notFound();
  const s=status(l);
  const more=radar().filter(r=>r.l.slug!==l.slug).sort((a,b)=>Number(b.l.kind===l.kind)-Number(a.l.kind===l.kind)).slice(0,3);
  const dated=l.starts&&l.deadline&&(l.kind==='hackathon'||l.kind==='contest');
  const event=dated?{'@context':'https://schema.org','@type':'Event',name:l.title,description:l.summary,startDate:l.starts,endDate:l.deadline,
    eventStatus:'https://schema.org/EventScheduled',
    eventAttendanceMode:l.mode==='online'?'https://schema.org/OnlineEventAttendanceMode':l.mode==='hybrid'?'https://schema.org/MixedEventAttendanceMode':'https://schema.org/OfflineEventAttendanceMode',
    location:{'@type':'VirtualLocation',url:l.url},organizer:{'@type':'Organization',name:l.organizer},url:absolute(`/hackathons/${l.slug}`)}:null;
  const facts=[
    {icon:Trophy,label:l.kind==='perks'?'What you get':'Prize',value:l.prize},
    {icon:Users,label:'Who can enter',value:l.audience},
    {icon:Globe2,label:'Where',value:l.location||modeLabel(l.mode)},
    {icon:CalendarClock,label:l.deadline?'Dates':'When',value:l.deadline
      ?[l.opens&&`Applications open ${formatDay(l.opens)}`,l.starts&&`Starts ${formatDay(l.starts)}`,`Deadline ${formatDay(l.deadline)}${l.deadlineNote?`, ${l.deadlineNote}`:''}`].filter(Boolean).join(' · ')
      :l.when},
  ];

  return <><Nav/><Breadcrumbs items={[{name:'Hackathons',path:'/hackathons'},{name:l.title,path:`/hackathons/${l.slug}`}]}/>
  {event&&s.state!=='closed'&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(event)}}/>}
  <main className="page-shell hk-shell"><div className="hk-wrap hk-detail">
    <Link className="hk-back" href="/hackathons"><ArrowLeft size={15}/>All hackathons</Link>
    {s.state==='closed'&&<p className="hk-closed">This listing closed on {formatDay(l.deadline)}. <Link href="/hackathons">See what&apos;s open now</Link>.</p>}
    <header className={`hk-detail-head u-${urgency(s)}`}>
      <div>
        <span className="hk-kind">{kindLabel(l.kind)} · {modeLabel(l.mode)}</span>
        <h1>{l.title}</h1>
        <p className="hk-org">by {l.organizer}</p>
        <p className="hk-lede">{l.summary}</p>
        {l.tags.length>0&&<ul className="hk-tags">{l.tags.map(t=><li key={t}>{t}</li>)}</ul>}
      </div>
      <aside className="hk-count">
        <span className="hk-status"><i/>{s.state==='closed'?'Closed':s.state==='always'?'Always on':s.state==='upcoming'?'Opens in':'Time left'}</span>
        {(s.state==='open'||s.state==='upcoming')&&<strong>{s.daysLeft}<small>{s.daysLeft===1?'day':'days'}</small></strong>}
        {s.state==='always'&&<strong className="small">{l.when}</strong>}
        {l.deadline&&s.state!=='closed'&&<div className="hk-bar"><span style={{width:`${Math.round(windowLeft(l)*100)}%`}}/></div>}
        {s.state!=='closed'&&<a className="primary" href={l.url} target="_blank" rel="noopener noreferrer">{l.kind==='perks'?'Get it':'Apply'} on the official site <ArrowUpRight size={15}/></a>}
        <small className="hk-host"><MapPin size={12}/>{new URL(l.url).hostname.replace(/^www\./,'')}</small>
      </aside>
    </header>

    <dl className="hk-facts">{facts.map(f=><div key={f.label}><dt><f.icon size={14}/>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>

    <article className="hk-body markdown" dangerouslySetInnerHTML={{__html:l.html}}/>

    <p className="hk-checked"><ShieldCheck size={15}/><span>Details checked on the official page on {formatDay(l.checked)}. Organizers can change dates, prizes and rules, so always confirm on <a href={l.url} target="_blank" rel="noopener noreferrer">the official page</a> before you apply.</span></p>

    {more.length>0&&<section className="hk-group">
      <div className="hk-group-head"><h2>More on the radar</h2><Link href="/hackathons">See all</Link></div>
      <div className="hk-grid">{more.map(({l:item,s:st})=><ListingCard key={item.slug} l={item} s={st}/>)}</div>
    </section>}
  </div></main><Footer/></>;
}
