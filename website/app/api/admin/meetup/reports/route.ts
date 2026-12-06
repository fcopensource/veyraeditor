import {authorized,notFound} from '@/lib/admin-api';
import {withDatabase} from '@/lib/db';
import {meetupError,ok,openReports,resolveReport} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Open Veyra Meetup reports, for moderators (admin key). */
export const GET=withDatabase(async(request:Request)=>{
  if(!authorized(request)) return notFound();
  try{return ok(await openReports());}catch(error){return meetupError(error);}
});

/** A moderator's decision: {id, action:'dismiss'|'ban'|'remove-photo'|'remove-post', photoId?}. */
export const POST=withDatabase(async(request:Request)=>{
  if(!authorized(request)) return notFound();
  try{
    const body=await request.json().catch(()=>null) as {id?:unknown;action?:unknown;photoId?:unknown}|null;
    const action=body?.action;
    if(action!=='dismiss'&&action!=='ban'&&action!=='remove-photo'&&action!=='remove-post') return ok({error:'Unknown action.'},400);
    return ok(await resolveReport(Number(body?.id)|0,action,Number(body?.photoId)|0));
  }catch(error){return meetupError(error);}
});
