import {withDatabase} from '@/lib/db';
import {meetupError,ok,follow,unfollow} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Follows someone: their posts show in your Following feed. */
export const POST=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await follow(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});

/** Stops following someone. */
export const DELETE=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await unfollow(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});
