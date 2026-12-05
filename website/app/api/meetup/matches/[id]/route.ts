import {withDatabase} from '@/lib/db';
import {meetupError,ok,unmatch} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Unmatch: the conversation ends for both of you. */
export const DELETE=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await unmatch(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});
