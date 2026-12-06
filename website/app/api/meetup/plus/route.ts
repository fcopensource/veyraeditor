import {withDatabase} from '@/lib/db';
import {meetupError,ok,claimPlus} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Unlocks Veyra Meetup Plus with a signed App Store transaction: {transaction}. */
export const POST=withDatabase(async(request:Request)=>{
  try{return ok(await claimPlus(request));}catch(error){return meetupError(error);}
});
