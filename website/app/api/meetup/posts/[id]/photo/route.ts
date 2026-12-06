import {withDatabase} from '@/lib/db';
import {meetupError,postPhoto} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** A post's photo. */
export const GET=withDatabase(async(request:Request,{params}:{params:Promise<{id:string}>})=>{
  try{
    const data=await postPhoto(request,Number((await params).id)|0);
    return new Response(new Uint8Array(data),{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, max-age=86400'}});
  }catch(error){return meetupError(error);}
});
