import {withDatabase} from '@/lib/db';
import {meetupError,ok,likePost,unlikePost} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Likes a post. */
export const POST=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await likePost(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});

/** Takes back a like. */
export const DELETE=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await unlikePost(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});
