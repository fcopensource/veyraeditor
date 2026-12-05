import {withDatabase} from '@/lib/db';
import {meetupError,ok,addPhoto,orderPhotos} from '@/lib/meetup';

export const dynamic='force-dynamic';

/** Adds a JPEG photo (the request body is the image). */
export const POST=withDatabase(async(request:Request)=>{
  try{return ok(await addPhoto(request));}catch(error){return meetupError(error);}
});

/** Puts your photos in a new order: {photos:[ids]}. */
export const PUT=withDatabase(async(request:Request)=>{
  try{return ok(await orderPhotos(request));}catch(error){return meetupError(error);}
});
