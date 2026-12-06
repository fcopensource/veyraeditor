import {authorized,notFound} from '@/lib/admin-api';
import {withDatabase} from '@/lib/db';
import {meetupError,moderatorPostPhoto} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** A reported post's photo, for moderators (admin key). */
export const GET=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  if(!authorized(request)) return notFound();
  try{return new Response(new Uint8Array(await moderatorPostPhoto(Number((await params).id)|0)),{headers:{'Content-Type':'image/jpeg','Cache-Control':'no-store'}});}
  catch(error){return meetupError(error);}
});
