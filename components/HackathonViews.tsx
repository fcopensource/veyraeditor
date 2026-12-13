import Link from 'next/link';
import {ArrowUpRight,CalendarClock,Gift,GraduationCap,Globe2,Trophy,Users} from 'lucide-react';
import {type Listing,type Status,formatDay,kindLabel,modeLabel,windowLeft} from '@/lib/hackathons';

const KIND_ICON={hackathon:Trophy,program:GraduationCap,contest:Users,perks:Gift};

/** Colour of the countdown: red in the last week, amber in the last three weeks, mint otherwise. */
export function urgency(s:Status){
  if(s.state==='upcoming')return 'soon';
  if(s.state==='always')return 'calm';
  return s.daysLeft<=7?'hot':s.daysLeft<=21?'warm':'cool';
}

export function ListingCard({l,s}:{l:Listing;s:Status}){
  const Icon=KIND_ICON[l.kind];
  const left=windowLeft(l);
  return <Link className={`hk-card u-${urgency(s)} k-${l.kind}`} href={`/hackathons/${l.slug}`}>
    <div className="hk-card-top">
      <span className="hk-kind"><Icon size={14}/>{kindLabel(l.kind)}</span>
      <span className="hk-status"><i/>{s.label}</span>
    </div>
    <h3>{l.title}</h3>
    <p className="hk-org">by {l.organizer}</p>
    <p className="hk-prize">{l.prize}</p>
    <ul className="hk-meta">
      <li><Globe2 size={13}/>{modeLabel(l.mode)}</li>
      <li><Users size={13}/>{l.audience}</li>
    </ul>
    {l.deadline&&<div className="hk-bar" aria-hidden><span style={{width:`${Math.round(left*100)}%`}}/></div>}
    <div className="hk-foot">
      <span><CalendarClock size={13}/>{l.deadline?<>Deadline {formatDay(l.deadline)}</>:l.when.length<=34?l.when:'Recurring'}</span>
      <b>Details<ArrowUpRight size={14}/></b>
    </div>
  </Link>;
}
