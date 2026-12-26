import {readFileSync,readdirSync} from 'node:fs';
import path from 'node:path';
import {marked} from 'marked';
import hljs from 'highlight.js';

/* Blog posts are Markdown files in content/blog/<slug>.md with a small front-matter header:
     ---
     title: …            description: …        date: 2026-10-01
     category: Guides    readingTime: 6
     updated: 2026-10-05 (optional)   keywords: a, b, c (optional)
     image: /blog/covers/<slug>.jpg   imageAlt: what it shows (optional cover, 1600×900 JPG)
     ---
   Add a file to publish a post; pages, sitemap and RSS pick it up at build time. */

export type Post={slug:string;title:string;description:string;date:string;updated:string;category:string;readingTime:number;keywords:string[];image:string;imageAlt:string;html:string;headings:{id:string;text:string}[]};
const DIR=path.join(process.cwd(),'content','blog');

const escapeHtml=(text:string)=>text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** Languages highlight.js doesn't know by these names: Apex reads like Java, shells like Bash. */
const LANGUAGE_ALIASES:Record<string,string>={apex:'java',sh:'bash',shell:'bash',zsh:'bash',ts:'typescript',js:'javascript',jsx:'javascript',tsx:'typescript',gitignore:'bash',text:'plaintext',soql:'sql',sosl:'sql'};
const LABELS:Record<string,string>={apex:'Apex',js:'JavaScript',javascript:'JavaScript',ts:'TypeScript',typescript:'TypeScript',bash:'Terminal',sh:'Terminal',shell:'Terminal',powershell:'PowerShell',python:'Python',json:'JSON',java:'Java',html:'HTML',css:'CSS',xml:'XML',yaml:'YAML',sql:'SQL',text:'Text',kotlin:'Kotlin',toml:'TOML',ini:'INI',http:'HTTP',nginx:'nginx',gitignore:'.gitignore'};
const slugify=(text:string)=>text.toLowerCase().replace(/<[^>]+>/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

/** Heading HTML as plain text: the table of contents is escaped again by React, so "don&#39;t" must become "don't" first. */
const plain=(html:string)=>html.replace(/<[^>]+>/g,'').replace(/&(lt|gt|quot|#39|amp);/g,(_,name:string)=>({lt:'<',gt:'>',quot:'"','#39':"'",amp:'&'}[name]!));

/** Reading time from the actual text (about 220 words a minute; code counts as words too), so it can't drift from the post. */
const minutesToRead=(markdown:string)=>Math.max(2,Math.round(markdown.split(/\s+/).filter(w=>/[A-Za-z0-9]/.test(w)).length/220));
function parse(slug:string,raw:string):Post{
  const text=raw.replace(/\r\n/g,'\n');
  const match=text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if(!match) throw new Error(`content/blog/${slug}.md needs a --- front-matter header ---`);
  const meta:Record<string,string>={};
  // Values may be quoted (needed when they contain a colon); the quotes are not part of the value.
  for(const line of match[1].split('\n')){const i=line.indexOf(':');if(i>0)meta[line.slice(0,i).trim()]=line.slice(i+1).trim().replace(/^(["'])([\s\S]*)\1$/,'$2');}
  // Headings get stable ids so the table of contents and shared links can jump to them.
  const headings:{id:string;text:string}[]=[];
  const renderer=new marked.Renderer();
  renderer.heading=({tokens,depth})=>{
    const inner=marked.Parser.parseInline(tokens);
    const id=slugify(inner);
    if(depth===2)headings.push({id,text:plain(inner)});
    return `<h${depth} id="${id}">${inner}</h${depth}>`;
  };
  // External links open in a new tab; internal ones stay on the site.
  renderer.link=({href,title,tokens})=>{
    const inner=marked.Parser.parseInline(tokens);
    const external=/^https?:\/\//.test(href);
    return `<a href="${href}"${title?` title="${title}"`:''}${external?' target="_blank" rel="noopener noreferrer"':''}>${inner}</a>`;
  };
  // Code is coloured at build time (no script in the browser) and gets a header with its language and a Copy button.
  renderer.code=({text,lang})=>{
    const name=(lang||'').trim().split(/\s+/)[0].toLowerCase();
    const language=LANGUAGE_ALIASES[name]||name;
    const body=language&&hljs.getLanguage(language)?hljs.highlight(text,{language,ignoreIllegals:true}).value:escapeHtml(text);
    const label=LABELS[name]||name||'code';
    return `<div class="code-block"><div class="code-head"><span>${escapeHtml(label)}</span><button type="button" class="code-copy" aria-label="Copy code">Copy</button></div><pre><code class="hljs${language?` language-${escapeHtml(language)}`:''}">${body}</code></pre></div>`;
  };
  const html=marked.parse(match[2],{async:false,gfm:true,renderer}) as string;
  const date=meta.date||'2026-01-01';
  return {slug,title:meta.title||slug,description:meta.description||'',date,updated:meta.updated||date,category:meta.category||'News',readingTime:minutesToRead(match[2]),
    keywords:(meta.keywords||'').split(',').map(k=>k.trim()).filter(Boolean),image:meta.image||'',imageAlt:meta.imageAlt||'',html,headings};
}

let cache:Post[]|null=null;
/** Every post, newest first. */
export function allPosts():Post[]{
  if(cache)return cache;
  const files=readdirSync(DIR).filter(file=>file.endsWith('.md'));
  cache=files.map(file=>parse(file.slice(0,-3),readFileSync(path.join(DIR,file),'utf8'))).sort((a,b)=>b.date.localeCompare(a.date));
  return cache;
}
export const getPost=(slug:string)=>allPosts().find(post=>post.slug===slug)||null;
/** Up to three other posts: the same category first, then the newest. */
export function relatedPosts(post:Post,count=3):Post[]{
  const others=allPosts().filter(item=>item.slug!==post.slug);
  return [...others.filter(item=>item.category===post.category),...others.filter(item=>item.category!==post.category)].slice(0,count);
}
export const formatDate=(date:string)=>new Date(date+'T12:00:00Z').toLocaleDateString('en',{year:'numeric',month:'long',day:'numeric'});
