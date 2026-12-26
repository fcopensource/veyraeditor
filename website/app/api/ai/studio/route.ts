import {UpstreamError,readMessages} from '@/lib/ai';
import {answer,apps,clientIp,releaseSlot,takeSlot} from '@/lib/gateway';

export const dynamic='force-dynamic';
export const maxDuration=180;

/* Veyra AI for the Salesforce Studio browser extension.

   Used by the browser extension and the "Veyra AI for Salesforce" VS Code extension. An extension's code is public, so it can't carry a secret key. This endpoint needs no key: it only
   answers as the "salesforce-studio" profile (content/ai-apps/salesforce-studio.md), with the server's
   own Claude key, and it is capped per visitor and per day so it can't be used as a free general AI.

   Environment:
     STUDIO_AI_PER_HOUR   requests per IP address per hour (default 40)
   The daily total is the profile's daily_limit. */

const APP='salesforce-studio';
const env=(name:string)=>(process.env[name]||'').trim();

/** Browsers send the extension's own origin; anything else (a web page) is not allowed to call this. */
const allowedOrigin=(origin:string)=>/^(chrome-extension|moz-extension|safari-web-extension):\/\/[a-z0-9-]+$/i.test(origin);
const cors=(request:Request):Record<string,string>=>{
  const origin=request.headers.get('origin')||'';
  return allowedOrigin(origin)?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'content-type','Access-Control-Max-Age':'86400',Vary:'Origin'}:{Vary:'Origin'};
};
const fail=(request:Request,message:string,status:number)=>Response.json({error:{message}},{status,headers:{...cors(request),'Cache-Control':'no-store'}});

// Hourly counts per IP, in memory (reset on restart): a cost guard, not an account system.
const store=globalThis as unknown as {studioHour?:{hour:number;perIp:Map<string,number>}};
function takeHourly(ip:string){
  const hour=Math.floor(Date.now()/3_600_000),limit=Number.parseInt(env('STUDIO_AI_PER_HOUR'),10)||40;
  if(store.studioHour?.hour!==hour) store.studioHour={hour,perIp:new Map()};
  const used=store.studioHour.perIp.get(ip)||0;
  if(used>=limit) return false;
  store.studioHour.perIp.set(ip,used+1);
  return true;
}

export function OPTIONS(request:Request){
  return new Response(null,{status:204,headers:cors(request)});
}

/** Browser extensions send their own origin. The VS Code extension runs outside a browser, so it sends no origin and
    names itself instead. Web pages always send an origin, so they still can't use this endpoint. */
const allowedClient=(request:Request)=>{
  const origin=request.headers.get('origin');
  if(origin) return allowedOrigin(origin);
  return /^vscode\/\d+\.\d+\.\d+$/.test(request.headers.get('x-veyra-client')||'');
};

export async function POST(request:Request){
  if(!allowedClient(request)) return fail(request,'This endpoint is only for the Salesforce Studio extensions.',403);
  const app=apps().get(APP);
  if(!app) return fail(request,'Salesforce Studio AI is not set up on this server.',503);

  const read=readMessages(await request.json().catch(()=>null));
  if(typeof read==='string') return fail(request,read,400);
  // The extension's instructions come from the server profile; callers can't replace them.
  const messages=read.messages.filter(m=>m.role!=='system');
  if(!messages.length) return fail(request,'Send a question.',400);

  const ip=clientIp(request);
  if(!takeHourly(ip)) return fail(request,'You have reached the hourly limit for Salesforce Studio AI. Please try again in a little while.',429);
  const refused=takeSlot(app,ip);
  if(refused) return fail(request,refused.includes('requests for today')?'Salesforce Studio AI has reached its limit for today. Please try again tomorrow.':refused,429);

  try{
    const {data}=await answer(app,messages,read.maxTokens);
    const choice=data.choices[0];
    return Response.json({answer:choice?.message.content??'',truncated:choice?.finish_reason==='length'},{headers:{...cors(request),'Cache-Control':'no-store'}});
  }catch(error){
    releaseSlot(app);
    if(error instanceof UpstreamError) return fail(request,error.message,error.status);
    console.error('[studio-ai] failed',error);
    return fail(request,'Salesforce Studio AI could not answer. Please try again.',500);
  }
}
