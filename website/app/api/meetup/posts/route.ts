import {withDatabase} from '@/lib/db';
import {meetupError,ok,createPost,feed} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** The feed: newest posts first, ?before=<post id> for more. */
export const GET=withDatabase(async(request:Request)=>{
  try{return ok(await feed(request));}catch(error){return meetupError(error);}
});

/** Shares a post: the body is the JPEG photo, ?caption= the caption. */
export const POST=withDatabase(async(request:Request)=>{
  try{return ok(await createPost(request));}catch(error){return meetupError(error);}
});
