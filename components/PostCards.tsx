import Link from 'next/link';
import {ArrowRight,ArrowUpRight,BookOpen,Bot,ChevronLeft,ChevronRight,Cpu,Newspaper,Rocket,ShieldCheck,Sparkles} from 'lucide-react';
import {allPosts,formatDate,type Post} from '@/lib/blog';

/* Blog cards. A post with an `image` shows it; for the rest the cover is drawn from the post itself:
   the category picks the colours and icon, and the slug decides where the light falls and which pattern shows,
   so no two covers look the same. */

const THEMES:Record<string,{hues:[number,number];icon:typeof Newspaper;verb:string}>={
  'Tech News':{hues:[188,262],icon:Newspaper,verb:'release'},
  Guides:{hues:[160,205],icon:BookOpen,verb:'learn'},
  Product:{hues:[8,38],icon:Rocket,verb:'ship'},
  Engineering:{hues:[262,300],icon:Cpu,verb:'build'},
  Security:{hues:[350,20],icon:ShieldCheck,verb:'audit'},
  Robotics:{hues:[170,28],icon:Bot,verb:'move'},
};
const theme=(category:string)=>THEMES[category]||{hues:[160,262] as [number,number],icon:Sparkles,verb:'read'};

/** A small stable number from a string (FNV-1a), so a post's cover never changes between visits. */
function seed(text:string){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

/** "#057": the post's place in the archive, oldest first. */
function issue(slug:string){const posts=allPosts();const i=posts.findIndex(p=>p.slug===slug);return '#'+String(i<0?0:posts.length-i).padStart(3,'0');}

export const categorySlug=(category:string)=>category.toLowerCase().replace(/[^a-z0-9]+/g,'-');

export function PostCover({post,large=false}:{post:Post;large?:boolean}){
  // Decorative here: the card's title says the same. The article page shows the image with its alt text.
  if(post.image) return <div className="pc-cover pc-photo"><img src={post.image} alt="" width={1600} height={900} loading={large?'eager':'lazy'} decoding="async"/></div>;
  const t=theme(post.category),s=seed(post.slug),Icon=t.icon;
  const pick=(n:number,shift:number)=>(s>>>shift)%n;
  const style={
    '--h1':t.hues[0]+pick(24,3)-12,'--h2':t.hues[1]+pick(24,9)-12,
    '--x':`${15+pick(70,5)}%`,'--y':`${10+pick(60,13)}%`,'--x2':`${20+pick(60,17)}%`,'--a':`${pick(360,21)}deg`,
  } as React.CSSProperties;
  const words=(post.keywords[0]||post.title).toLowerCase().replace(/[^a-z0-9.+# -]/g,'').split(' ').slice(0,4).join('-');
  return <div className={`pc-cover pat-${pick(4,7)}${large?' large':''}`} style={style} aria-hidden="true">
    <span className="pc-pattern"/><span className="pc-orb one"/><span className="pc-orb two"/>
    <span className="pc-icon"><Icon/></span>
    <code className="pc-code"><b>$</b> {t.verb} <i>{words}</i></code>
    <span className="pc-issue">{issue(post.slug)}</span>
  </div>;
}

export function PostCard({post,variant='grid'}:{post:Post;variant?:'grid'|'lead'|'side'}){
  return <Link href={`/blog/${post.slug}`} className={`pc-card pc-${variant}`}>
    <PostCover post={post} large={variant==='lead'}/>
    <div className="pc-body">
      <span className="pc-meta"><em>{post.category}</em><time dateTime={post.date}>{formatDate(post.date)}</time></span>
      {variant==='lead'?<h2>{post.title}</h2>:<h3>{post.title}</h3>}
      {variant!=='side'&&<p>{post.description}</p>}
      <span className="pc-foot">{post.readingTime} min read<span className="pc-go">{variant==='lead'?<>Read the story <ArrowRight size={15}/></>:<ArrowUpRight size={16}/>}</span></span>
    </div>
  </Link>;
}

/** Previous / numbered pages / Next. `href(n)` builds the address of page n. */
export function Pagination({page,pages,href}:{page:number;pages:number;href:(n:number)=>string}){
  if(pages<=1) return null;
  const shown=[...new Set([1,page-1,page,page+1,pages])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);
  const items:(number|'gap')[]=[];
  shown.forEach((n,i)=>{if(i&&n-shown[i-1]>1)items.push('gap');items.push(n);});
  return <nav className="pc-pages" aria-label="Pages">
    {page>1?<Link className="pc-step" href={href(page-1)} rel="prev"><ChevronLeft size={16}/>Newer</Link>:<span className="pc-step off"><ChevronLeft size={16}/>Newer</span>}
    <span className="pc-nums">{items.map((n,i)=>n==='gap'?<span key={'g'+i} className="pc-gap">…</span>
      :n===page?<span key={n} className="pc-num on" aria-current="page">{n}</span>:<Link key={n} className="pc-num" href={href(n)}>{n}</Link>)}</span>
    {page<pages?<Link className="pc-step" href={href(page+1)} rel="next">Older<ChevronRight size={16}/></Link>:<span className="pc-step off">Older<ChevronRight size={16}/></span>}
    <span className="pc-of">Page {page} of {pages}</span>
  </nav>;
}
