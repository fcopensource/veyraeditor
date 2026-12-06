import {withDatabase} from '@/lib/db';
import {meetupError,ok,deletePost} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Deletes one of your posts. */
export const DELETE=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await deletePost(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});
