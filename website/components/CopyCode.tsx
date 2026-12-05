'use client';
import {useState} from 'react';
import {Check,Copy} from 'lucide-react';

/** A room code with a Copy button. */
export function CopyCode({code}:{code:string}){
  const [copied,setCopied]=useState(false);
  return <button type="button" className="connect-code" onClick={()=>{void navigator.clipboard.writeText(code).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),1600);});}}>
    <code>{code}</code>{copied?<Check size={16} aria-label="Copied"/>:<Copy size={16} aria-label="Copy code"/>}
  </button>;
}
