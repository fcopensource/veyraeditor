import {withDatabase} from '@/lib/db';
import {meetupError,ok,discover} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** People to like or pass. */
export const GET=withDatabase(async(request:Request)=>{
  try{return ok(await discover(request));}catch(error){return meetupError(error);}
});
