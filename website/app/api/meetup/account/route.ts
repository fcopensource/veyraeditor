import {withDatabase} from '@/lib/db';
import {meetupError,ok,deleteAccount} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Deletes your Veyra account and all your Veyra Meetup data. */
export const DELETE=withDatabase(async(request:Request)=>{
  try{return ok(await deleteAccount(request));}catch(error){return meetupError(error);}
});
