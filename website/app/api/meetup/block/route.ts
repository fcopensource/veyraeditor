import {withDatabase} from '@/lib/db';
import {meetupError,ok,block} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Blocks someone: {userId}. */
export const POST=withDatabase(async(request:Request)=>{
  try{return ok(await block(request));}catch(error){return meetupError(error);}
});
