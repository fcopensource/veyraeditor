/**
 * Veyra Connect: live rooms in Veyra Studio, with video, voice, screen sharing, chat and live code.
 *
 * Media runs on LiveKit (LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET). This module creates rooms, issues the
 * short-lived pass a signed-in Veyra user needs to join one, and carries out the host's controls. The room's settings
 * (host, title, locked, guests can edit) live in the LiveKit room's metadata, which only this server can change.
 */
import {randomInt} from 'node:crypto';
import {AccessToken,RoomServiceClient,TrackSource,type ParticipantInfo} from 'livekit-server-sdk';

export type ConnectUser={id:number;name:string;email:string};
export type RoomSettings={v:1;host:number;hostName:string;title:string;locked:boolean;allowEdit:boolean;created:number};
export type JoinInfo={url:string;token:string;code:string;title:string;host:boolean;hostName:string;invite:string;identity:string;settings:RoomSettings};
export type HostAction={action:'lock'|'unlock'|'allow-edit'|'deny-edit'|'mute'|'remove'|'end';identity?:string};

export class ConnectError extends Error{constructor(readonly status:number,message:string){super(message);}}

const SITE=process.env.NEXT_PUBLIC_SITE_URL||'https://veyraeditor.com';
const MAX_PARTICIPANTS=50;
const MAX_ROOMS_PER_HOST=3;
// Room codes look like "kfp-wxqa-mzt": easy to read out, no look-alike letters (i, l, o).
const LETTERS='abcdefghjkmnpqrstuvwxyz';
const CODE=/^[a-hj-km-np-z]{3}-[a-hj-km-np-z]{4}-[a-hj-km-np-z]{3}$/;

export function connectConfigured(){return !!(process.env.LIVEKIT_URL&&process.env.LIVEKIT_API_KEY&&process.env.LIVEKIT_API_SECRET);}
function config(){
  if(!connectConfigured())throw new ConnectError(503,"Veyra Connect isn't available on this server yet.");
  return {url:process.env.LIVEKIT_URL!,key:process.env.LIVEKIT_API_KEY!,secret:process.env.LIVEKIT_API_SECRET!};
}
/** LiveKit's server API speaks HTTP(S) at the same address as the WebSocket clients use. */
export const roomService=()=>{const {url,key,secret}=config();return new RoomServiceClient(url.replace(/^ws/,"http"),key,secret);};
const service=roomService;

/** For tests: which kinds of track a participant publishes. */
export {TrackSource};
export const validCode=(code:string)=>CODE.test(code);
export function newCode(){
  const part=(n:number)=>Array.from({length:n},()=>LETTERS[randomInt(LETTERS.length)]).join('');
  return `${part(3)}-${part(4)}-${part(3)}`;
}
export const inviteUrl=(code:string)=>`${SITE}/connect/${code}`;
const displayName=(user:ConnectUser)=>(user.name||'').trim().slice(0,60)||user.email.split('@')[0].slice(0,60)||'Veyra user';
const cleanTitle=(title:unknown,user:ConnectUser)=>String(title??'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,80)||`${displayName(user)}'s room`;

export function parseSettings(metadata:string|undefined):RoomSettings|null{
  try{const value=JSON.parse(metadata||'');return value?.v===1&&typeof value.host==='number'?value as RoomSettings:null;}catch{return null;}
}
async function findRoom(code:string){
  if(!validCode(code))throw new ConnectError(404,'That room code is not valid. Codes look like abc-defg-hjk.');
  const [room]=await service().listRooms([code]);
  const settings=parseSettings(room?.metadata);
  if(!room||!settings)throw new ConnectError(404,'This room has ended, or the code is wrong.');
  return {room,settings};
}

/** A pass for one person to join one room, valid for six hours. Each join gets its own identity, so the same person
 *  can be in a room on two computers; the participant's metadata says who they are and whether they host. */
async function pass(user:ConnectUser,code:string,settings:RoomSettings):Promise<JoinInfo>{
  const {url,key,secret}=config();
  const host=settings.host===user.id;
  const identity=`u${user.id}-${newCode().slice(0,3)}${randomInt(1000)}`;
  const token=new AccessToken(key,secret,{identity,name:displayName(user),ttl:'6h',metadata:JSON.stringify({userId:user.id,host})});
  token.addGrant({room:code,roomJoin:true,canPublish:true,canSubscribe:true,canPublishData:true,canUpdateOwnMetadata:false});
  return {url,token:await token.toJwt(),code,title:settings.title,host,hostName:settings.hostName,invite:inviteUrl(code),identity,settings};
}

export async function createRoom(user:ConnectUser,title:unknown):Promise<JoinInfo>{
  const rooms=service();
  const mine=(await rooms.listRooms()).filter(room=>parseSettings(room.metadata)?.host===user.id);
  if(mine.length>=MAX_ROOMS_PER_HOST)throw new ConnectError(429,`You already host ${mine.length} rooms. End one before starting another.`);
  const settings:RoomSettings={v:1,host:user.id,hostName:displayName(user),title:cleanTitle(title,user),locked:false,allowEdit:false,created:Date.now()};
  for(let attempt=0;attempt<5;attempt++){
    const code=newCode();
    if((await rooms.listRooms([code])).length)continue;
    // An empty room closes itself after 10 minutes; once everyone has left, after 2 minutes.
    await rooms.createRoom({name:code,emptyTimeout:600,departureTimeout:120,maxParticipants:MAX_PARTICIPANTS,metadata:JSON.stringify(settings)});
    return pass(user,code,settings);
  }
  throw new ConnectError(503,'Could not create a room. Please try again.');
}

export async function joinRoom(user:ConnectUser,code:string):Promise<JoinInfo>{
  const {room,settings}=await findRoom(code);
  const host=settings.host===user.id;
  if(settings.locked&&!host)throw new ConnectError(403,'The host has locked this room. Ask them to unlock it.');
  if(!host&&room.numParticipants>=MAX_PARTICIPANTS)throw new ConnectError(403,'This room is full.');
  return pass(user,code,settings);
}

/** Public details for the invite page: no one's identity, just what the room is and whether it is open. */
export async function roomPreview(code:string){
  try{
    const {room,settings}=await findRoom(code);
    return {title:settings.title,hostName:settings.hostName,people:room.numParticipants,locked:settings.locked};
  }catch(error){if(error instanceof ConnectError&&error.status===404)return null;throw error;}
}

/** Only the room's host may lock it, let guests edit, mute or remove someone, or end it for everyone. */
export async function hostAction(user:ConnectUser,code:string,request:HostAction):Promise<RoomSettings>{
  const {settings}=await findRoom(code);
  if(settings.host!==user.id)throw new ConnectError(403,'Only the host can do that.');
  const rooms=service();
  const update=async(change:Partial<RoomSettings>)=>{const next={...settings,...change};await rooms.updateRoomMetadata(code,JSON.stringify(next));return next;};
  switch(request.action){
    case 'lock':return update({locked:true});
    case 'unlock':return update({locked:false});
    case 'allow-edit':return update({allowEdit:true});
    case 'deny-edit':return update({allowEdit:false});
    case 'end':await rooms.deleteRoom(code);return settings;
    case 'mute':case 'remove':{
      const identity=String(request.identity||'');
      if(!/^u\d+-[a-z0-9]{3,8}$/.test(identity))throw new ConnectError(400,'Choose someone in the room.');
      let target:ParticipantInfo;
      try{target=await rooms.getParticipant(code,identity);}catch{throw new ConnectError(404,'They have already left the room.');}
      let targetUser:unknown;try{targetUser=JSON.parse(target.metadata||'{}').userId;}catch{targetUser=null;}
      if(request.action==='remove'&&targetUser===user.id)throw new ConnectError(400,"You can't remove yourself. Leave or end the room instead.");
      if(request.action==='remove'){await rooms.removeParticipant(code,identity);return settings;}
      for(const track of target.tracks)if(track.source===TrackSource.MICROPHONE&&!track.muted)await rooms.mutePublishedTrack(code,identity,track.sid,true);
      return settings;
    }
    default:throw new ConnectError(400,'Unknown action.');
  }
}

export const connectError=(error:unknown)=>error instanceof ConnectError
  ?Response.json({error:error.message},{status:error.status,headers:{'Cache-Control':'no-store'}})
  :(console.error('Veyra Connect:',error),Response.json({error:'Veyra Connect is having trouble. Please try again.'},{status:502,headers:{'Cache-Control':'no-store'}}));
