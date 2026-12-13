import {NextResponse} from 'next/server';
import {currentUser} from '@/lib/auth';
import {withDatabase} from '@/lib/db';
import {closeOwnJob} from '@/lib/jobs';

export const dynamic='force-dynamic';

/** The employer closes one of their own jobs early (filled, or posted by mistake). { id } */
export const POST=withDatabase(async(request:Request)=>{
  const user=await currentUser();
  if(!user) return NextResponse.json({error:'Please log in.'},{status:401});
  const body=await request.json().catch(()=>({})) as {id?:unknown};
  const id=Number(body.id);
  if(!Number.isInteger(id)||id<=0) return NextResponse.json({error:'Missing job.'},{status:400});
  if(!await closeOwnJob(id,user.id)) return NextResponse.json({error:'That job is not open, or it is not yours.'},{status:404});
  return NextResponse.json({ok:true},{headers:{'Cache-Control':'no-store'}});
});
