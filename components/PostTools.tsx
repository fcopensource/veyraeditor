'use client';
import {useEffect,useState} from 'react';
import {Check,Link2,Linkedin,Twitter} from 'lucide-react';

/** Reading progress along the top of an article, and Copy buttons on its code blocks (rendered at build time). */
export function PostEnhancements(){
  const [progress,setProgress]=useState(0);
  useEffect(()=>{
    const body=document.querySelector('.post-body');
    const onScroll=()=>{
      if(!body)return;
      const rect=body.getBoundingClientRect();
      const total=rect.height-window.innerHeight*0.6;
      setProgress(Math.min(1,Math.max(0,(-rect.top+window.innerHeight*0.2)/Math.max(1,total))));
    };
    onScroll();
    window.addEventListener('scroll',onScroll,{passive:true});
    const onClick=async(event:MouseEvent)=>{
      const button=(event.target as Element).closest?.('.code-copy') as HTMLButtonElement|null;
      if(!button)return;
      const code=button.closest('.code-block')?.querySelector('code')?.textContent??'';
      try{await navigator.clipboard.writeText(code);button.textContent='Copied';button.classList.add('done');}
      catch{button.textContent='Press Ctrl+C';}
      setTimeout(()=>{button.textContent='Copy';button.classList.remove('done');},1600);
    };
    document.addEventListener('click',onClick);
    // The table of contents follows the section being read.
    const links=[...document.querySelectorAll<HTMLAnchorElement>('.post-toc a')];
    const observer=links.length?new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){
        links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')===`#${entry.target.id}`));
      }
    },{rootMargin:'-20% 0px -70% 0px'}):null;
    document.querySelectorAll('.post-body h2[id]').forEach(h=>observer?.observe(h));
    return()=>{window.removeEventListener('scroll',onScroll);document.removeEventListener('click',onClick);observer?.disconnect();};
  },[]);
  return <div className="read-progress" aria-hidden="true"><i style={{transform:`scaleX(${progress})`}}/></div>;
}

/** Share links: copy, X and LinkedIn. No third-party scripts; plain links to the networks' share pages. */
export function ShareBar({url,title}:{url:string;title:string}){
  const [copied,setCopied]=useState(false);
  const u=encodeURIComponent(url),t=encodeURIComponent(title);
  return <div className="post-share" aria-label="Share this article">
    <span>Share</span>
    <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true);setTimeout(()=>setCopied(false),1600);}catch{/* clipboard blocked */}}}>{copied?<Check size={14}/>:<Link2 size={14}/>}{copied?'Copied':'Copy link'}</button>
    <a href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X"><Twitter size={14}/></a>
    <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"><Linkedin size={14}/></a>
  </div>;
}
