import {withDatabase} from '@/lib/db';
import {meetupError,ok,personPosts} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** A member's posts, for their profile. */
export const GET=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await personPosts(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});
