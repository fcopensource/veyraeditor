// Veyra news bot: researches the latest AI and developer-tools news with Claude (web search + web fetch)
// and writes original "Tech News" posts into website/content/blog/. Run from the repository root:
//
//   ANTHROPIC_API_KEY=... node scripts/news-bot/news-bot.mjs
//
// Settings (environment variables):
//   NEWS_POSTS   how many posts to write this run, 1-5 (default 2)
//   NEWS_MODEL   Claude model (default claude-haiku-5-5, the cheapest; claude-sonnet-5-5 writes better for more)
//   BLOG_DIR     where posts live (default website/content/blog)
// Writes news-summary.md (a summary for the pull request / job page) and prints the new files.

import Anthropic from '@anthropic-ai/sdk';
import {existsSync,readFileSync,readdirSync,writeFileSync,appendFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const BLOG_DIR=path.resolve(process.env.BLOG_DIR||'website/content/blog');
const COUNT=Math.min(5,Math.max(1,Number.parseInt(process.env.NEWS_POSTS||'2',10)||2));
const MODEL=process.env.NEWS_MODEL||'claude-haiku-5-5';
// Server-side refusal fallbacks exist for the larger models only (not Haiku).
const FALLBACK=/^claude-(opus|sonnet|fable)-/.test(MODEL)?{betas:['server-side-fallback-2026-07-01'],fallbacks:'default'}:{};
const TODAY=new Date().toISOString().slice(0,10);
const SUMMARY_FILE=path.resolve('news-summary.md');

const client=new Anthropic({timeout:15*60*1000,maxRetries:3});

// ---------- What the site already has ----------

function readPosts(){
  return readdirSync(BLOG_DIR).filter(file=>file.endsWith('.md')).map(file=>{
    const raw=readFileSync(path.join(BLOG_DIR,file),'utf8').replace(/\r\n/g,'\n');
    const meta={};
    const head=raw.match(/^---\n([\s\S]*?)\n---\n/);
    if(head)for(const line of head[1].split('\n')){const i=line.indexOf(':');if(i>0)meta[line.slice(0,i).trim()]=line.slice(i+1).trim();}
    const urls=[...raw.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map(m=>m[1]);
    return {slug:file.slice(0,-3),title:meta.title||'',date:meta.date||'',category:meta.category||'',urls};
  });
}

const normalize=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

// ---------- Talking to Claude ----------

const SYSTEM=`You are the news editor of veyraeditor.com, a website for software developers.
You write original, accurate "Tech News" articles about AI (agents, new models, AI developer tools) and developer tools
(editors and IDEs, GitHub, languages and runtimes, browsers, developer platforms).

Rules you never break:
- Every fact must come from a page you actually opened with web_fetch in this conversation. Prefer the company's own
  blog, release notes, changelog or documentation. News sites are secondary sources only.
- Never invent or guess facts, numbers, prices, dates, version numbers, model names, quotes or people.
  If you cannot confirm something, leave it out.
- Write in your own words. Never copy sentences from a source; a short quote in quotation marks with attribution is fine.
- Plain, direct English for developers. No hype ("game-changer", "revolutionary"), no filler introductions,
  no emojis, no conclusion that repeats the article.
- Do not advertise anything, including Veyra.`;

/** Runs one request to the end, following pause_turn (long server-side tool use) until Claude finishes. */
async function ask(prompt,tools,maxTokens=32000){
  const messages=[{role:'user',content:prompt}];
  for(let round=0;round<8;round++){
    const stream=client.beta.messages.stream({
      model:MODEL,
      max_tokens:maxTokens,
      system:SYSTEM,
      thinking:{type:'adaptive'},
      output_config:{effort:'medium'},
      ...FALLBACK,
      tools,
      messages,
    });
    const message=await stream.finalMessage();
    if(message.stop_reason==='pause_turn'){
      messages.push({role:'assistant',content:message.content});
      continue;
    }
    if(message.stop_reason==='refusal')throw new Error(`Claude declined (${message.stop_details?.category??'no category'})`);
    if(message.stop_reason==='max_tokens')throw new Error('The answer was cut off (max_tokens)');
    return message.content.filter(block=>block.type==='text').map(block=>block.text).join('\n');
  }
  throw new Error('Claude did not finish after 8 rounds');
}

const webSearch=maxUses=>({type:'web_search_20260318',name:'web_search',max_uses:maxUses});
const webFetch=maxUses=>({type:'web_fetch_20260318',name:'web_fetch',max_uses:maxUses,max_content_tokens:8000});

// ---------- 1. Pick the stories ----------

async function pickStories(posts){
  const recent=posts.filter(post=>post.category==='Tech News'||post.date>=daysAgo(60))
    .map(post=>`- ${post.date} ${post.title}`).join('\n');
  const prompt=`Today is ${TODAY}. Find the most important news for software developers from the last 7 days.

Look at these areas (use few, well-aimed searches, then open only the official pages you need):
1. AI: new or updated models (Anthropic, OpenAI, Google DeepMind, Meta, Mistral, xAI, DeepSeek, Qwen, open-weight models),
   AI agents and agent frameworks, AI coding tools and APIs.
2. Developer tools: VS Code and other editors/IDEs, GitHub and Copilot, JetBrains, Node.js, Python, TypeScript, Rust, Go,
   browser developer features, major developer-platform or cloud launches.

The site already covered these, so skip the same stories:
${recent||'(nothing yet)'}

Pick ${COUNT+2} different stories, most important first. Each one must be confirmed on an official page that you opened
with web_fetch, and must be from the last 7 days. Prefer a mix of AI and developer-tools stories.

Answer with only a JSON object between <stories> and </stories>, in this shape:
<stories>{"stories":[{"headline":"short factual headline","summary":"two sentences on what happened",
"official_urls":["https://..."],"other_urls":["https://..."],"date":"YYYY-MM-DD of the announcement"}]}</stories>`;
  const text=await ask(prompt,[webSearch(6),webFetch(6)]);
  const match=text.match(/<stories>([\s\S]*?)<\/stories>/);
  if(!match)throw new Error('No <stories> block in the answer');
  const data=JSON.parse(match[1].trim().replace(/^```(json)?|```$/g,''));
  const stories=(data.stories||[]).filter(story=>story.headline&&Array.isArray(story.official_urls)&&story.official_urls.length);
  // Skip anything whose official page the site already cites.
  const cited=new Set(posts.flatMap(post=>post.urls).map(url=>url.replace(/[#?].*$/,'').replace(/\/$/,'')));
  return stories.filter(story=>!story.official_urls.some(url=>cited.has(url.replace(/[#?].*$/,'').replace(/\/$/,''))));
}

// ---------- 2. Write one article ----------

async function writeArticle(story,posts){
  const slugs=posts.map(post=>post.slug).join(', ');
  const prompt=`Today is ${TODAY}. Write a Tech News article for developers about this story:

Headline: ${story.headline}
Summary: ${story.summary}
Official sources: ${story.official_urls.join(' ')}
Other sources: ${(story.other_urls||[]).join(' ')||'none'}

First open the official sources with web_fetch (and search for more official detail if needed). Then write the article.

Format: Markdown with this front matter, exactly these fields:
---
title: <clear, specific title, under 90 characters, no quotes around it>
description: <one sentence under 160 characters>
date: ${TODAY}
category: Tech News
readingTime: <minutes as a whole number, about 220 words per minute>
keywords: <6-10 comma-separated phrases people would search for>
---

Body (700-1,200 words):
- Start with 2-3 sentences: what happened and why it matters to developers.
- Then ## sections with the details: what changed, availability, pricing or limits, how to try it. Add a short code or
  command example only when it genuinely helps and you are sure it is correct.
- A section "## What it means for developers" with real analysis: trade-offs, who should care, what to do next.
- End with "## Sources": a bullet list of Markdown links to every page you used, official pages first, each as
  - [Page title](https://...) (Publisher)
- You may link to an existing article on this site only with these slugs, as /blog/<slug>: ${slugs}

Return only the finished article between <article> and </article>.`;
  const text=await ask(prompt,[webFetch(4),webSearch(1)]);
  const match=text.match(/<article>([\s\S]*?)<\/article>/);
  if(!match)throw new Error('No <article> block in the answer');
  return match[1].trim().replace(/^```(markdown|md)?\n|\n```$/g,'').trim()+'\n';
}

// ---------- 3. Check it before saving ----------

function check(markdown,posts){
  const text=markdown.replace(/\r\n/g,'\n');
  const head=text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if(!head)throw new Error('missing front matter');
  const meta={};
  for(const line of head[1].split('\n')){const i=line.indexOf(':');if(i>0)meta[line.slice(0,i).trim()]=line.slice(i+1).trim();}
  const body=head[2];
  const words=body.split(/\s+/).filter(Boolean).length;
  const problems=[];
  if(!meta.title||meta.title.length>110)problems.push('title missing or too long');
  if(!meta.description||meta.description.length>180)problems.push('description missing or too long');
  if(!meta.keywords)problems.push('keywords missing');
  if(words<550)problems.push(`too short (${words} words)`);
  if(words>1800)problems.push(`too long (${words} words)`);
  if(!/^## Sources\s*$/m.test(body)||!/\]\(https?:\/\//.test(body.split(/^## Sources\s*$/m)[1]||''))problems.push('no Sources section with links');
  if(/as an ai|i cannot browse|i don't have access/i.test(body))problems.push('contains assistant chatter');
  for(const link of body.matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g))if(!posts.some(post=>post.slug===link[1]))problems.push(`links to a missing post /blog/${link[1]}`);
  if(posts.some(post=>normalize(post.title)===normalize(meta.title||'')))problems.push('same title as an existing post');
  if(problems.length)throw new Error(problems.join('; '));
  // Fixed fields are always set by the bot, whatever the model wrote.
  const readingTime=Math.max(2,Math.round(words/220));
  const front=`---\ntitle: ${meta.title}\ndescription: ${meta.description}\ndate: ${TODAY}\ncategory: Tech News\nreadingTime: ${readingTime}\nkeywords: ${meta.keywords}\n---\n`;
  return {title:meta.title,description:meta.description,words,markdown:front+body.replace(/^\n+/,'\n')};
}

function slugFor(title,posts){
  const base=title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').split('-').slice(0,9).join('-')||`tech-news-${TODAY}`;
  let slug=base,n=2;
  while(posts.some(post=>post.slug===slug)||existsSync(path.join(BLOG_DIR,`${slug}.md`)))slug=`${base}-${n++}`;
  return slug;
}

function daysAgo(days){return new Date(Date.now()-days*864e5).toISOString().slice(0,10);}

// ---------- Main ----------

async function main(){
  if(!process.env.ANTHROPIC_API_KEY)throw new Error('ANTHROPIC_API_KEY is not set');
  const posts=readPosts();
  console.log(`Model ${MODEL}, ${posts.length} existing posts, writing up to ${COUNT}.`);
  const stories=await pickStories(posts);
  console.log(`Candidate stories: ${stories.length}`);
  // Warnings show on the run page and in the public API, so a quiet day is easy to tell apart from a broken bot.
  if(!stories.length)console.log('::warning title=No candidate stories::The bot found no new stories today (all already covered, or the search returned nothing).');
  stories.forEach((story,i)=>console.log(`  ${i+1}. ${story.headline} — ${story.official_urls[0]}`));

  const written=[];
  for(const story of stories){
    if(written.length>=COUNT)break;
    try{
      const article=check(await writeArticle(story,posts),posts);
      const slug=slugFor(article.title,posts);
      writeFileSync(path.join(BLOG_DIR,`${slug}.md`),article.markdown);
      posts.push({slug,title:article.title,date:TODAY,category:'Tech News',urls:story.official_urls});
      written.push({slug,...article,sources:story.official_urls});
      console.log(`Wrote ${slug}.md (${article.words} words)`);
    }catch(error){
      console.log(`Skipped "${story.headline}": ${error.message}`);
      console.log(`::warning title=Skipped a story::${String(story.headline).replace(/[\r\n]+/g,' ')}: ${String(error.message).replace(/[\r\n]+/g,' ').slice(0,300)}`);
    }
  }

  const summary=written.length
    ?`## Tech News for ${TODAY}\n\n`+written.map(item=>`### ${item.title}\n${item.description}\n\n- File: \`website/content/blog/${item.slug}.md\` (${item.words} words)\n- Official sources: ${item.sources.join(', ')}\n- Live at: https://veyraeditor.com/blog/${item.slug}\n`).join('\n')+`\nWritten by the news bot (${MODEL}) from official sources.\n`
    :`No new Tech News on ${TODAY}: no story passed the checks.\n`;
  writeFileSync(SUMMARY_FILE,summary);
  if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,`count=${written.length}\ntitles=${written.map(item=>item.title).join('; ').replace(/\n/g,' ')}\n`);
  console.log(`Done: ${written.length} new post(s).`);
  if(!written.length&&stories.length)console.log(`::warning title=No posts written::${stories.length} candidate stories, none passed the checks. See the "Skipped a story" warnings for why.`);
}

export {check,readPosts,slugFor};

if(import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(error=>{
  if(error instanceof Anthropic.AuthenticationError)console.error('The Anthropic API key is invalid. Check the ANTHROPIC_API_KEY secret.');
  else if(error instanceof Anthropic.RateLimitError)console.error('Rate limited by the Anthropic API. Try again later.');
  else if(error instanceof Anthropic.APIError)console.error(`Anthropic API error ${error.status}: ${error.message}`);
  else console.error(error);
  process.exit(1);
});
