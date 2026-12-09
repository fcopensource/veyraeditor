import {withDatabase} from '@/lib/db';
import {meetupError,ok,followList} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Your followers (?list=followers) or the people you follow (?list=following). */
export const GET=withDatabase(async(request:Request)=>{
  try{return ok(await followList(request));}catch(error){return meetupError(error);}
});
