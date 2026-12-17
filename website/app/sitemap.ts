import type {MetadataRoute} from 'next';
import {latestRelease} from '@/lib/releases';
import {absolute} from '@/lib/site';
import {allPosts} from '@/lib/blog';
import {radar} from '@/lib/hackathons';
import {getLiveProducts} from '@/lib/catalog';
import {JETBRAINS_PLUGINS} from '@/lib/jetbrains';
import {databaseConfigured} from '@/lib/db';
import {jobPath,openJobs} from '@/lib/jobs';

export const revalidate=3600;

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const {extensions:EXTENSIONS}=await getLiveProducts();
  const release=await latestRelease();
  const updated=release?.publishedAt?new Date(release.publishedAt):new Date();
  // Open jobs only; closed and expired ones drop out of the sitemap by themselves.
  const jobs=databaseConfigured()?await openJobs({},200).catch(()=>[]):[];
  return [
    {url:absolute('/'),lastModified:updated,changeFrequency:'weekly',priority:1},
    {url:absolute('/download'),lastModified:updated,changeFrequency:'weekly',priority:0.9},
    {url:absolute('/jetbrains'),lastModified:updated,changeFrequency:'monthly',priority:0.7},
    ...JETBRAINS_PLUGINS.map(p=>({url:absolute(`/jetbrains/${p.slug}`),lastModified:new Date(p.released),changeFrequency:'monthly' as const,priority:0.7})),
    {url:absolute('/features'),lastModified:updated,changeFrequency:'monthly',priority:0.9},
    {url:absolute('/jobs'),lastModified:jobs[0]?.approvedAt?new Date(jobs[0].approvedAt):updated,changeFrequency:'daily',priority:0.8},
    ...jobs.map(job=>({url:absolute(jobPath(job)),lastModified:new Date(job.approvedAt||job.createdAt),changeFrequency:'weekly' as const,priority:0.6})),
    {url:absolute('/connect'),lastModified:new Date('2026-12-06'),changeFrequency:'monthly',priority:0.9},
    {url:absolute('/live-share-alternative'),lastModified:new Date('2026-12-12'),changeFrequency:'monthly',priority:0.9},
    {url:absolute('/facesync'),lastModified:new Date('2026-12-12'),changeFrequency:'monthly',priority:0.8},
    {url:absolute('/flightcoders/kinly'),lastModified:new Date('2026-12-06'),changeFrequency:'monthly',priority:0.7},
    {url:absolute('/flightcoders/kinly/guidelines'),lastModified:new Date('2026-12-06'),changeFrequency:'yearly',priority:0.4},
    {url:absolute('/flightcoders/kinly/privacy'),lastModified:new Date('2026-12-06'),changeFrequency:'yearly',priority:0.4},
    {url:absolute('/flightcoders/kinly/terms'),lastModified:new Date('2026-12-06'),changeFrequency:'yearly',priority:0.4},
    {url:absolute('/extensions'),lastModified:updated,changeFrequency:'monthly',priority:0.8},
    // Every extension's page, from lib/products.ts.
    ...EXTENSIONS.map(p=>({url:absolute(p.href),lastModified:p.updated?new Date(p.updated):updated,changeFrequency:'monthly' as const,priority:0.8})),
    {url:absolute('/mongodb/docs'),lastModified:new Date('2026-10-22'),changeFrequency:'monthly',priority:0.6},
    {url:absolute('/salesforce-studio'),lastModified:updated,changeFrequency:'monthly',priority:0.8},
    {url:absolute('/salesforce-studio/privacy'),lastModified:updated,changeFrequency:'yearly',priority:0.3},
    {url:absolute('/baazcyber'),lastModified:new Date('2026-11-08'),changeFrequency:'monthly',priority:0.8},
    {url:absolute('/baazcyber/privacy'),lastModified:new Date('2026-11-08'),changeFrequency:'yearly',priority:0.3},
    {url:absolute('/pdf'),lastModified:new Date('2026-10-19'),changeFrequency:'monthly',priority:0.8},
    {url:absolute('/veyra-snap'),lastModified:new Date('2026-11-22'),changeFrequency:'monthly',priority:0.8},
    {url:absolute('/json-viewer'),lastModified:new Date('2026-11-25'),changeFrequency:'monthly',priority:0.8},
    {url:absolute('/json-viewer/privacy'),lastModified:new Date('2026-11-25'),changeFrequency:'yearly',priority:0.3},
    {url:absolute('/dxray'),lastModified:new Date('2026-11-25'),changeFrequency:'monthly',priority:0.8},
    {url:absolute('/pdf/privacy'),lastModified:new Date('2026-10-19'),changeFrequency:'yearly',priority:0.3},
    {url:absolute('/docs'),lastModified:updated,changeFrequency:'monthly',priority:0.8},
    {url:absolute('/vs-code-alternative'),changeFrequency:'monthly',priority:0.8},
    {url:absolute('/faq'),lastModified:updated,changeFrequency:'monthly',priority:0.7},
    {url:absolute('/changelog'),lastModified:updated,changeFrequency:'weekly',priority:0.7},
    {url:absolute('/roadmap'),lastModified:updated,changeFrequency:'monthly',priority:0.6},
    {url:absolute('/about'),changeFrequency:'yearly',priority:0.5},
    {url:absolute('/flightcoders'),changeFrequency:'monthly',priority:0.8},
    {url:absolute('/security'),changeFrequency:'monthly',priority:0.6},
    {url:absolute('/news'),lastModified:new Date((allPosts().find(post=>post.category==='Tech News')?.date||'2026-11-21')+'T12:00:00Z'),changeFrequency:'weekly',priority:0.8},
    {url:absolute('/blog'),lastModified:new Date(allPosts()[0]?.date||Date.now()),changeFrequency:'weekly',priority:0.8},
    ...allPosts().map(post=>({url:absolute(`/blog/${post.slug}`),lastModified:new Date(post.updated+'T12:00:00Z'),changeFrequency:'monthly' as const,priority:0.7})),
    {url:absolute('/hackathons'),changeFrequency:'daily',priority:0.8},
    ...radar().map(({l})=>({url:absolute(`/hackathons/${l.slug}`),lastModified:new Date(l.checked+'T12:00:00Z'),changeFrequency:'weekly' as const,priority:0.6})),
    {url:absolute('/contact'),changeFrequency:'yearly',priority:0.5},
    {url:absolute('/privacy'),changeFrequency:'yearly',priority:0.2},
    {url:absolute('/terms'),changeFrequency:'yearly',priority:0.2},
  ];
}
