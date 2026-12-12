import {aiStatus} from '@/lib/ai';
import {checkDatabase} from '@/lib/db';
import {checkMail} from '@/lib/mail';
import {authorized} from '@/lib/admin-api';

export const dynamic='force-dynamic';

/** GET /api/health: is the site up, can it reach its database and mail server, and which provider answers
    Veyra AI? Error codes and provider names only, never credentials. */
export async function GET(request:Request){
  // Everyone gets up or down. The details (server names, error text, a live mail server login) need the admin key.
  if(!authorized(request)){
    const database=await checkDatabase();
    return Response.json({ok:database.connected},{status:database.connected?200:503,headers:{'Cache-Control':'no-store'}});
  }
  const [database,mail]=await Promise.all([checkDatabase(),checkMail()]);
  return Response.json({ok:database.connected,database,mail,ai:aiStatus()},{status:database.connected?200:503,headers:{'Cache-Control':'no-store'}});
}
