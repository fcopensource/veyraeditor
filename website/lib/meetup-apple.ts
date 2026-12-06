import 'server-only';
import {X509Certificate,createHash,verify} from 'node:crypto';

/*
 * Verifies App Store purchases for Veyra Meetup Plus. The app sends the signed transaction (a JWS) that StoreKit 2
 * gives it. Its certificate chain must end at Apple Root CA - G3 (pinned below by fingerprint), each certificate must
 * be signed by the next and be in date, and the JWS must be signed by the first one. Nothing is trusted otherwise.
 */

/** SHA-256 fingerprint of Apple Root CA - G3 (https://www.apple.com/certificateauthority/AppleRootCA-G3.cer). */
const APPLE_ROOT_G3='63:34:3A:BF:B8:9A:6A:03:EB:B5:7E:9B:3F:5F:A7:BE:7C:4F:5C:75:6F:30:17:B3:A8:C4:88:C3:65:3E:91:79';
/** Apple marks its App Store signing certificates with these extensions. */
const LEAF_OID='1.2.840.113635.100.6.11.1', INTERMEDIATE_OID='1.2.840.113635.100.6.2.1';
export const BUNDLE_ID='com.veyra.meetup';
export const PLUS_PRODUCTS=['com.veyra.meetup.plus.monthly','com.veyra.meetup.plus.yearly'];

export type AppleTransaction={
  bundleId:string;productId:string;transactionId:string;originalTransactionId:string;
  expiresDate?:number;revocationDate?:number;environment:string;appAccountToken?:string;type?:string;
};

const b64url=(s:string)=>Buffer.from(s.replace(/-/g,'+').replace(/_/g,'/'),'base64');
const hasOid=(cert:X509Certificate,oid:string)=>{
  // Node doesn't list extensions, but the OID's DER encoding appears in the raw certificate.
  const parts=oid.split('.').map(Number);
  const bytes=[40*parts[0]+parts[1]];
  for(const n of parts.slice(2)){
    const chunk=[n&0x7f];let v=n>>7;
    while(v>0){chunk.unshift((v&0x7f)|0x80);v>>=7;}
    bytes.push(...chunk);
  }
  return cert.raw.includes(Buffer.from([0x06,bytes.length,...bytes]));
};

/** Returns the transaction when the JWS is genuinely from the App Store, or throws. */
export function verifyTransaction(jws:string,now=new Date()):AppleTransaction{
  const [h,p,s]=String(jws||'').split('.');
  if(!h||!p||!s)throw new Error('not a JWS');
  const header=JSON.parse(b64url(h).toString('utf8')) as {alg?:string;x5c?:string[]};
  if(header.alg!=='ES256'||!Array.isArray(header.x5c)||header.x5c.length!==3)throw new Error('unexpected header');
  const [leaf,intermediate,root]=header.x5c.map(c=>new X509Certificate(Buffer.from(c,'base64')));
  if(root.fingerprint256!==APPLE_ROOT_G3)throw new Error('not signed by Apple');
  if(!hasOid(leaf,LEAF_OID)||!hasOid(intermediate,INTERMEDIATE_OID))throw new Error('not an App Store certificate');
  if(!leaf.verify(intermediate.publicKey)||!intermediate.verify(root.publicKey)||!root.verify(root.publicKey))throw new Error('broken certificate chain');
  for(const cert of [leaf,intermediate,root])
    if(now<new Date(cert.validFrom)||now>new Date(cert.validTo))throw new Error('certificate out of date');
  const ok=verify('sha256',Buffer.from(`${h}.${p}`),{key:leaf.publicKey,dsaEncoding:'ieee-p1363'},b64url(s));
  if(!ok)throw new Error('bad signature');
  return JSON.parse(b64url(p).toString('utf8')) as AppleTransaction;
}

/** The UUID the app attaches to purchases (appAccountToken), so a purchase can only unlock the account that made it. */
export function accountToken(userId:number){
  const h=createHash('sha256').update('veyra-meetup-plus:'+userId).digest('hex');
  return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-a${h.slice(17,20)}-${h.slice(20,32)}`;
}
