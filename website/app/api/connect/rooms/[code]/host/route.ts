import {tokenUser} from '@/lib/ai';
import {withDatabase} from '@/lib/db';
import {connectError,hostAction,ConnectError,type HostAction} from '@/lib/connect';

export const dynamic='force-dynamic';

/** The host's controls: lock, let guests edit, mute or remove someone, end the room. */
export const POST=withDatabase(async(request:Request,{params}:{params:Promise<{code:string}>})=>{
  const user=await tokenUser(request);
  try{
    if(!user)throw new ConnectError(401,'Sign in to your Veyra account again.');
    const {code}=await params;
    const body=await request.json().catch(()=>({})) as HostAction;
    return Response.json({settings:await hostAction(user,code.toLowerCase(),body)},{headers:{'Cache-Control':'no-store'}});
  }catch(error){return connectError(error);}
});
