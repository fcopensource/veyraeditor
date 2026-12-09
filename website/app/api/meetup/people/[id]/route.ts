import {withDatabase} from '@/lib/db';
import {meetupError,ok,person} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Someone's profile page, with follower counts and whether you follow, liked or matched them. */
export const GET=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await person(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});
