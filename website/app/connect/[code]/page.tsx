import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Lock,Radio,Users} from 'lucide-react';
import {Nav} from '@/components/Nav';
import {Footer} from '@/components/Footer';
import {CopyCode} from '@/components/CopyCode';
import {connectConfigured,roomPreview,validCode} from '@/lib/connect';

export const dynamic='force-dynamic';
// Invite links are private: keep them out of search engines.
export const metadata:Metadata={title:'Join a Veyra Connect room',robots:{index:false,follow:false}};

/** The page an invite link opens: what the room is, and how to join it from Veyra Studio. */
export default async function ConnectInvite({params}:{params:Promise<{code:string}>}){
  const code=(await params).code.toLowerCase();
  if(!validCode(code))notFound();
  const room=connectConfigured()?await roomPreview(code).catch(()=>undefined):undefined;
  return <><Nav/><main className="page-shell connect-invite">
    <div className="page-head">
      <span><Radio size={13} aria-hidden="true"/> VEYRA CONNECT</span>
      {room===null?<><h1>This room has ended.</h1><p>Ask the host for a new invite link.</p></>
        :<><h1>{room?`Join “${room.title}”`:'You’re invited to a live room'}</h1>
          <p>{room?<>Hosted by <b>{room.hostName}</b> · <Users size={14} aria-hidden="true"/> {room.people} {room.people===1?'person':'people'} here{room.locked&&<> · <Lock size={14} aria-hidden="true"/> locked</>}</>:'Video, voice, screen sharing, chat and live code, inside Veyra Studio.'}</p></>}
    </div>
    {room!==null&&<div className="connect-steps">
      <a className="button primary connect-open" href={`veyra://connect/${code}`}>Open in Veyra Studio</a>
      <p>Or open Veyra Studio, click <b>Connect</b> on the right edge, and enter this code:</p>
      <CopyCode code={code}/>
      <p className="connect-note">You need a free Veyra account to join. Don’t have Veyra Studio yet? <Link href="/download">Download it</Link>.</p>
    </div>}
  </main><Footer/></>;
}
