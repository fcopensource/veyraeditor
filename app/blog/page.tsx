import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowRight,Rss,Search} from 'lucide-react';
import {Nav} from '@/components/Nav';
import {Footer} from '@/components/Footer';
import {Breadcrumbs} from '@/components/Breadcrumbs';
import {Pagination,PostCard,categorySlug} from '@/components/PostCards';
import {allPosts,formatDate} from '@/lib/blog';
import {absolute,jsonLd,OG_IMAGE} from '@/lib/site';
import './blog.css';

/* The blog: category tabs, search, the newest stories up top, then 12 posts a page. */
const PER_PAGE=12;
type Params={page?:string;category?:string;q?:string};

function select(params:Params){
  const posts=allPosts();
  const categories=[...new Set(posts.map(p=>p.category))].sort((a,b)=>posts.filter(p=>p.category===b).length-posts.filter(p=>p.category===a).length);
  const category=categories.find(c=>categorySlug(c)===params.category)||null;
  const q=(params.q||'').trim().slice(0,60);
  const words=q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches=posts.filter(p=>(!category||p.category===category)&&words.every(w=>`${p.title} ${p.description} ${p.keywords.join(' ')}`.toLowerCase().includes(w)));
  const pages=Math.max(1,Math.ceil(matches.length/PER_PAGE));
  const page=Number(params.page||1);
  return {posts,categories,category,q,matches,pages,page:Number.isInteger(page)&&page>=1?page:NaN};
}
function href(category:string|null,page:number,q=''){
  const sp=new URLSearchParams();
  if(category) sp.set('category',categorySlug(category));
  if(q) sp.set('q',q);
  if(page>1) sp.set('page',String(page));
  const s=sp.toString();return s?`/blog?${s}`:'/blog';
}

export async function generateMetadata({searchParams}:{searchParams:Promise<Params>}):Promise<Metadata>{
  const {category,q,page,pages}=select(await searchParams);
  const base=category?`${category} articles`:'Blog: VS Code Guides, Developer News and Engineering';
  const title=page>1&&page<=pages?`${base} (page ${page})`:base;
  return {
    title,
    description:category?`Every ${category} article from the Veyra team, newest first.`:'Guides, developer tech news and engineering notes from the Veyra team: VS Code tips, AI coding tools, TypeScript, Git and how Veyra is built.',
    alternates:{canonical:q?'/blog':href(category,page>1?page:1),types:{'application/rss+xml':'/blog/rss.xml'}},
    robots:q?{index:false,follow:true}:undefined,
    openGraph:{images:[OG_IMAGE],url:'/blog',title:'The Veyra blog'},
  };
}

export default async function Blog({searchParams}:{searchParams:Promise<Params>}){
  const {posts,categories,category,q,matches,pages,page}=select(await searchParams);
  if(Number.isNaN(page)||page>pages) notFound();
  const showcase=page===1&&!category&&!q;
  const top=showcase?matches.slice(0,3):[];
  const list=showcase?matches.slice(3,PER_PAGE):matches.slice((page-1)*PER_PAGE,page*PER_PAGE);
  const news=posts.filter(p=>p.category==='Tech News').length;
  // Topics people search for most often, from the posts' own keywords.
  const TOPICS=['Claude','Salesforce','Apex','TypeScript','Copilot','Security','Python','Git','VS Code','Gemini','Next.js','Robotics'];
  const topics=TOPICS.map(t=>({t,n:posts.filter(p=>`${p.title} ${p.keywords.join(' ')}`.toLowerCase().includes(t.toLowerCase())).length})).filter(x=>x.n>=2);
  const listing={'@context':'https://schema.org','@type':'Blog','@id':absolute('/blog#blog'),name:'The Veyra blog',url:absolute('/blog'),publisher:{'@id':absolute('/#organization')},inLanguage:'en',
    blogPost:matches.slice(0,PER_PAGE).map(p=>({'@type':p.category==='Tech News'?'NewsArticle':'BlogPosting',headline:p.title,url:absolute(`/blog/${p.slug}`),datePublished:p.date,dateModified:p.updated}))};
  return <><Nav/><Breadcrumbs items={[{name:'Blog',path:'/blog'}]}/><main className="page-shell blog-shell"><div className="blog-wrap">
    <header className="blog-hero">
      <span className="blog-kicker"><i/>THE VEYRA BLOG</span>
      <h1>Read what&apos;s changing<br/><em>in how we write code.</em></h1>
      <p>Hands-on guides, developer tech news with links to every source, and notes on how Veyra is built. Written by developers, for developers.</p>
      <div className="blog-stats">
        <span><b>{posts.length}</b> articles</span><span><b>{news}</b> news stories</span>
        <span>Updated <b>{formatDate(posts[0]?.date||'')}</b></span>
        <a href="/blog/rss.xml"><Rss size={14}/>RSS feed</a>
      </div>
    </header>

    {showcase&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(listing)}}/>}
    {showcase&&topics.length>0&&<nav className="blog-topics" aria-label="Popular topics"><span>Popular topics</span>{topics.map(({t,n})=><Link key={t} href={`/blog?q=${encodeURIComponent(t)}`}>{t}<small>{n}</small></Link>)}</nav>}

    <div className="blog-tools">
      <nav className="blog-tabs" aria-label="Categories">
        <Link className={!category?'on':''} href={href(null,1,q)}>All <small>{posts.length}</small></Link>
        {categories.map(c=><Link key={c} className={category===c?'on':''} href={href(c,1,q)}>{c} <small>{posts.filter(p=>p.category===c).length}</small></Link>)}
      </nav>
      <form className="blog-search" action="/blog" method="get" role="search">
        {category&&<input type="hidden" name="category" value={categorySlug(category)}/>}
        <Search size={16}/><input name="q" defaultValue={q} placeholder="Search articles" aria-label="Search articles" maxLength={60}/>
      </form>
    </div>

    {(q||category)&&<p className="blog-found">{matches.length} {matches.length===1?'article':'articles'}{q&&<> for “{q}”</>}{category&&<> in {category}</>} · <Link href="/blog">Show all</Link></p>}

    {top.length>0&&<section className="blog-top" aria-label="Latest">
      <PostCard post={top[0]} variant="lead"/>
      <div className="blog-side">{top.slice(1).map(p=><PostCard key={p.slug} post={p} variant="side"/>)}</div>
    </section>}

    {matches.length===0?<div className="blog-empty"><h2>Nothing found.</h2><p>Try another word, or <Link href="/blog">browse every article</Link>.</p></div>
    :<>
      {showcase&&<div className="blog-section-head"><h2>More stories</h2><Link href="/news">All tech news <ArrowRight size={14}/></Link></div>}
      <div className="blog-grid">{list.map(p=><PostCard key={p.slug} post={p}/>)}</div>
      <Pagination page={page} pages={pages} href={n=>href(category,n,q)}/>
    </>}

    <section className="blog-follow">
      <div><h2>Never miss a release.</h2><p>New articles land in the RSS feed the moment they&apos;re published. Add it to Feedly, Inoreader or any reader.</p></div>
      <div><a className="primary" href="/blog/rss.xml"><Rss size={16}/>Subscribe by RSS</a><Link className="secondary" href="/news">Tech News</Link></div>
    </section>
  </div></main><Footer/></>;
}
