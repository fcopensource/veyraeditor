import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowRight,Rss} from 'lucide-react';
import {ContentPage} from '@/components/ContentPage';
import {Pagination,PostCard} from '@/components/PostCards';
import {allPosts} from '@/lib/blog';
import {OG_IMAGE,absolute,jsonLd} from '@/lib/site';
import '../blog/blog.css';

/* Tech News: the blog posts in the "Tech News" category, newest first, 12 a page. Each is a normal post at /blog/<slug>. */
const PER_PAGE=12;
const news=()=>allPosts().filter(post=>post.category==='Tech News');
const pageOf=(value?:string)=>{const n=Number(value||1);return Number.isInteger(n)&&n>=1?n:NaN;};
const href=(n:number)=>n>1?`/news?page=${n}`:'/news';

export async function generateMetadata({searchParams}:{searchParams:Promise<{page?:string}>}):Promise<Metadata>{
  const page=pageOf((await searchParams).page);
  const base='Tech News for Developers: AI Models, VS Code, GitHub, JetBrains';
  return {
    title:page>1?`${base} (page ${page})`:base,
    description:'Developer tech news, explained: new AI models and coding agents, VS Code and Visual Studio releases, GitHub, JetBrains and more. What changed and what it means for your work.',
    alternates:{canonical:href(page>1?page:1),types:{'application/rss+xml':'/blog/rss.xml'}},
    openGraph:{images:[OG_IMAGE],url:'/news',title:'Tech News for developers | Veyra'},
  };
}

export default async function News({searchParams}:{searchParams:Promise<{page?:string}>}){
  const posts=news(),pages=Math.max(1,Math.ceil(posts.length/PER_PAGE)),page=pageOf((await searchParams).page);
  if(Number.isNaN(page)||page>pages) notFound();
  const shown=posts.slice((page-1)*PER_PAGE,page*PER_PAGE);
  const list={'@context':'https://schema.org','@type':'CollectionPage',name:'Tech News for developers',url:absolute(href(page)),
    mainEntity:{'@type':'ItemList',itemListElement:shown.map((post,i)=>({'@type':'ListItem',position:(page-1)*PER_PAGE+i+1,url:absolute(`/blog/${post.slug}`),name:post.title}))}};
  return <ContentPage path="/news" crumb="Tech News" kicker="TECH NEWS" title="Developer news, minus the noise."
    intro={<>The releases and announcements that change how you write code: AI models and agents, VS Code, GitHub, Microsoft and JetBrains, with links to every source. <a href="/blog/rss.xml" className="rss-link"><Rss size={14}/>RSS</a></>}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(list)}}/>
    <div className="blog-grid">{shown.map(post=><PostCard key={post.slug} post={post}/>)}</div>
    <Pagination page={page} pages={pages} href={href}/>
    <p><Link href="/blog" className="card-link">Guides and engineering notes on the blog <ArrowRight size={14}/></Link></p>
  </ContentPage>;
}
