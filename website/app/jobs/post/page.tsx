import type {Metadata} from 'next';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {ContentPage} from '@/components/ContentPage';
import {JobForm} from '@/components/JobForm';
import {currentUser} from '@/lib/auth';
import {databaseConfigured} from '@/lib/db';
import '../jobs.css';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Post a developer job for free',description:'Post a software developer job on Veyra Jobs for free. Every job is reviewed by a person and stays open for 30 days.',alternates:{canonical:'/jobs/post'}};

export default async function PostJob(){
  if(!databaseConfigured()) return <ContentPage path="/jobs/post" crumb="Post a job" kicker="VEYRA JOBS" title="Post a job" intro="Posting jobs is not available right now. Please try again later."><p><Link href="/jobs">Back to jobs</Link></p></ContentPage>;
  const user=await currentUser().catch(()=>null);
  if(!user) redirect('/login?next=/jobs/post');
  return <ContentPage path="/jobs/post" crumb="Post a job" kicker="VEYRA JOBS" title="Post a developer job."
    intro={<>Free, reviewed by a person, and open for 30 days. Signed in as {user.email}. <Link href="/jobs/mine">Your jobs</Link></>}>
    <JobForm/>
  </ContentPage>;
}
