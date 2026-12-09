import {withDatabase} from '@/lib/db';
import {meetupError,ok,likesYou} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Message requests: people who liked you and are waiting for your answer. */
export const GET=withDatabase(async(request:Request)=>{
  try{return ok(await likesYou(request));}catch(error){return meetupError(error);}
});
