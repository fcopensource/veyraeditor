import {withDatabase} from '@/lib/db';
import {meetupError,ok,swipe} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Like or pass: {userId, like}. Returns the match when the like is mutual. */
export const POST=withDatabase(async(request:Request)=>{
  try{return ok(await swipe(request));}catch(error){return meetupError(error);}
});
