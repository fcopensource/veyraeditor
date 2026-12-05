import {withDatabase} from '@/lib/db';
import {meetupError,ok,report} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Reports and blocks someone: {userId, reason, details}. */
export const POST=withDatabase(async(request:Request)=>{
  try{return ok(await report(request));}catch(error){return meetupError(error);}
});
