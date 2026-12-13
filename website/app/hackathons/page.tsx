import type {Metadata} from 'next';
import Link from 'next/link';
import {ArrowRight,ShieldCheck} from 'lucide-react';
import {Nav} from '@/components/Nav';
import {Footer} from '@/components/Footer';
import {Breadcrumbs} from '@/components/Breadcrumbs';
import {ListingCard,urgency} from '@/components/HackathonViews';
import {KINDS,type Kind,formatDay,radar} from '@/lib/hackathons';
import {OG_IMAGE,absolute,jsonLd} from '@/lib/site';
import './hackathons.css';

/* The hackathon radar: live hackathons, paid open-source programs, contests and student perks, nearest deadline first. */
export const revalidate=3600;
type Params={kind?:string;where?:string};
const WHERE=[{id:'online',label:'Online'},{id:'in-person',label:'In person'}] as const;

function seedOf(text:string){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

function select(params:Params){
  const all=radar();
  const kind=KINDS.find(k=>k.id===params.kind)?.id||null;
  const where=WHERE.find(w=>w.id===params.where)?.id||null;
  // "In person" includes hybrid events; "Online" includes them too, since you can take part from home.
  const byWhere=all.filter(r=>!where||r.l.mode==='hybrid'||r.l.mode===where);
  const rows=byWhere.filter(r=>!kind||r.l.kind===kind);
  return {all,byWhere,rows,kind,where};
}
function href(kind:Kind|null,where:string|null){
  const sp=new URLSearchParams();
  if(kind)sp.set('kind',kind);
  if(where)sp.set('where',where);
  const s=sp.toString();return s?`/hackathons?${s}`:'/hackathons';
}

export async function generateMetadata({searchParams}:{searchParams:Promise<Params>}):Promise<Metadata>{
  const p=await searchParams;
  const filtered=Boolean(p.kind||p.where);
  return {
    title:'Live Hackathons, Paid Programs and Student Perks for Developers',
    description:'Open hackathons with real prize money, paid open-source programs like Google Summer of Code and Outreachy, and free tools for students. Nearest deadline first, every listing checked on its official page.',
    alternates:{canonical:'/hackathons'},
    robots:filtered?{index:false,follow:true}:undefined,
    openGraph:{images:[OG_IMAGE],url:'/hackathons',title:'The hackathon radar'},
  };
}

export default async function Hackathons({searchParams}:{searchParams:Promise<Params>}){
  const {all,byWhere,rows,kind,where}=select(await searchParams);
  const open=all.filter(r=>r.s.state==='open');
  const cash=open.filter(r=>r.l.kind==='hackathon'||r.l.kind==='contest').reduce((sum,r)=>sum+r.l.prizeUsd,0);
  const timeline=all.filter(r=>r.s.state!=='always').slice(0,6);
  const dated=all.filter(r=>r.s.state!=='always');
  const blips=dated.map((r,i)=>{
    const angle=((seedOf('radar')%360)/360+i/dated.length)*2*Math.PI;
    const radius=8+Math.min(1,Math.max(0,r.s.daysLeft)/120)*38;
    return {r,x:50+Math.cos(angle)*radius,y:50+Math.sin(angle)*radius};
  });
  const groups=[
    {id:'open',title:'Open now',note:'Apply before the deadline.'},
    {id:'upcoming',title:'Opening soon',note:'Get ready now, apply when they open.'},
    {id:'always',title:'Always on',note:'Recurring programs and free perks.'},
  ].map(g=>({...g,rows:rows.filter(r=>r.s.state===g.id)})).filter(g=>g.rows.length);
  const list={'@context':'https://schema.org','@type':'ItemList',name:'Live hackathons and developer programs',
    itemListElement:all.map((r,i)=>({'@type':'ListItem',position:i+1,url:absolute(`/hackathons/${r.l.slug}`),name:r.l.title}))};

  return <><Nav/><Breadcrumbs items={[{name:'Hackathons',path:'/hackathons'}]}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(list)}}/>
  <main className="page-shell hk-shell"><div className="hk-wrap">
    <header className="hk-hero">
      <div className="hk-hero-text">
        <span className="hk-kicker"><i/>HACKATHON RADAR</span>
        <h1>Build it. Ship it.<br/><em>Get paid for it.</em></h1>
        <p>Live hackathons with real prize money, paid open-source programs like Google Summer of Code, and free tools for students. Nearest deadline first. Every listing links straight to the official page.</p>
        <div className="hk-stats">
          <span><b>{open.length}</b> open now</span>
          {cash>0&&<span><b>${(Math.floor(cash/1000)*1000).toLocaleString('en-US')}+</b> in cash prizes open</span>}
          {open[0]&&<span>Next deadline <b>{formatDay(open[0].l.deadline,false)}</b></span>}
        </div>
      </div>
      <div className="hk-radar" aria-hidden>
        <div className="hk-ring r1"/><div className="hk-ring r2"/><div className="hk-ring r3"/><div className="hk-cross"/>
        <div className="hk-sweep"/>
        {blips.map(({r,x,y})=><span key={r.l.slug} className={`hk-blip u-${urgency(r.s)}${x>55?' flip':''}`} style={{left:`${x}%`,top:`${y}%`,animationDelay:`${((Math.atan2(y-50,x-50)*180/Math.PI+450)%360)/360*6}s`}}><b>{r.l.title.split(/[:(]/)[0].slice(0,26)}</b></span>)}
        <span className="hk-radar-label">closer to the centre = closing sooner</span>
      </div>
    </header>

    {timeline.length>0&&<section className="hk-timeline" aria-label="Upcoming deadlines">
      <h2>Deadlines ahead</h2>
      <ol>{timeline.map(({l,s})=><li key={l.slug} className={`u-${urgency(s)}`}>
        <Link href={`/hackathons/${l.slug}`}>
          <time>{formatDay(s.state==='upcoming'?l.opens:l.deadline,false)}</time>
          <i/>
          <b>{l.title}</b>
          <small>{s.label}</small>
        </Link>
      </li>)}</ol>
    </section>}

    <div className="hk-tools">
      <nav className="hk-tabs" aria-label="Type">
        <Link className={!kind?'on':''} href={href(null,where)}>Everything <small>{byWhere.length}</small></Link>
        {KINDS.map(k=><Link key={k.id} className={kind===k.id?'on':''} href={href(k.id,where)}>{k.plural} <small>{byWhere.filter(r=>r.l.kind===k.id).length}</small></Link>)}
      </nav>
      <nav className="hk-where" aria-label="Where">
        <Link className={!where?'on':''} href={href(kind,null)}>Anywhere</Link>
        {WHERE.map(w=><Link key={w.id} className={where===w.id?'on':''} href={href(kind,w.id)}>{w.label}</Link>)}
      </nav>
    </div>

    {groups.length===0?<div className="hk-empty">
      <h2>Nothing open here right now.</h2>
      <p>We only list real, confirmed events, so some sections are empty between seasons. <Link href="/hackathons">See everything on the radar</Link>.</p>
    </div>:groups.map(g=><section key={g.id} className="hk-group">
      <div className="hk-group-head"><h2>{g.title}</h2><span>{g.note}</span></div>
      <div className="hk-grid">{g.rows.map(({l,s})=><ListingCard key={l.slug} l={l} s={s}/>)}</div>
    </section>)}

    <section className="hk-trust">
      <ShieldCheck size={22}/>
      <div><h2>Checked by hand, gone when it closes.</h2><p>Every listing is checked on its official page before it goes up, and drops off the radar the day after its deadline. Prizes and dates can still change, so confirm the rules on the official page before you apply. We never charge to list or to apply.</p></div>
      <Link className="primary" href="/contact">Suggest a hackathon <ArrowRight size={15}/></Link>
    </section>
  </div></main><Footer/></>;
}
