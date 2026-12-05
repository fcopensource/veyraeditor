import {withDatabase} from '@/lib/db';
import {meetupError,ok,matches} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Your matches, newest conversation first. */
export const GET=withDatabase(async(request:Request)=>{
  try{return ok(await matches(request));}catch(error){return meetupError(error);}
});
