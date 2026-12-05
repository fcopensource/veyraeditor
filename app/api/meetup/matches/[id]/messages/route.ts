import {withDatabase} from '@/lib/db';
import {meetupError,ok,messages,send} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Messages after ?after=<id>; marks them read. */
export const GET=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await messages(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});

/** Sends a message: {text}. */
export const POST=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await send(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});
