import {withDatabase} from '@/lib/db';
import {meetupError,ok,getProfile,saveProfile} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Your account and Veyra Meetup profile (null until you make one). */
export const GET=withDatabase(async(request:Request)=>{
  try{return ok(await getProfile(request));}catch(error){return meetupError(error);}
});

/** Creates or updates your profile. */
export const PUT=withDatabase(async(request:Request)=>{
  try{return ok(await saveProfile(request));}catch(error){return meetupError(error);}
});
