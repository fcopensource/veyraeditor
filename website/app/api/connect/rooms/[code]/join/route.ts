import {tokenUser} from '@/lib/ai';
import {withDatabase} from '@/lib/db';
import {connectError,joinRoom,ConnectError} from '@/lib/connect';

export const dynamic='force-dynamic';

/** A pass to join a Veyra Connect room, for a signed-in Veyra user. */
export const POST=withDatabase(async(request:Request,{params}:{params:Promise<{code:string}>})=>{
  const user=await tokenUser(request);
  try{
    if(!user)throw new ConnectError(401,'Sign in to your Veyra account to join a room.');
    const {code}=await params;
    return Response.json(await joinRoom(user,code.toLowerCase()),{headers:{'Cache-Control':'no-store'}});
  }catch(error){return connectError(error);}
});
