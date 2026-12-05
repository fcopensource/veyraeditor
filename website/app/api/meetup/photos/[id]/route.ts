import {withDatabase} from '@/lib/db';
import {meetupError,ok,photo,removePhoto} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** A photo, for signed-in members who can see its owner. */
export const GET=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{
    const data=await photo(request,Number((await params).id)|0);
    return new Response(new Uint8Array(data),{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, max-age=86400'}});
  }catch(error){return meetupError(error);}
});

/** Removes one of your photos. */
export const DELETE=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{return ok(await removePhoto(request,Number((await params).id)|0));}catch(error){return meetupError(error);}
});
