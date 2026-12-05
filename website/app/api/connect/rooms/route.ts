import {tokenUser} from '@/lib/ai';
import {withDatabase} from '@/lib/db';
import {connectError,createRoom,ConnectError} from '@/lib/connect';

export const dynamic='force-dynamic';

/** Veyra Studio starts a Veyra Connect room; the signed-in user becomes its host. */
export const POST=withDatabase(async(request:Request)=>{
  const user=await tokenUser(request);
  try{
    if(!user)throw new ConnectError(401,'Sign in to your Veyra account to start a room.');
    const body=await request.json().catch(()=>({}));
    return Response.json(await createRoom(user,body?.title),{headers:{'Cache-Control':'no-store'}});
  }catch(error){return connectError(error);}
});
