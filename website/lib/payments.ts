import {createHmac,timingSafeEqual} from 'node:crypto';

/* Payments through Dodo Payments (merchant of record: it handles cards, UPI, tax and receipts).
   One "Pay what you want" product in the Dodo dashboard covers every payment; the buyer picks the amount here.
   Env: DODO_PAYMENTS_API_KEY (dodo_test_… or dodo_live_…), DODO_PAYMENTS_PRODUCT_ID (pdt_…),
        DODO_PAYMENTS_WEBHOOK_SECRET (whsec_…). The key's prefix decides test or live mode. */

const env=(name:string)=>(process.env[name]||'').trim();

export const paymentsConfigured=()=>!!(env('DODO_PAYMENTS_API_KEY')&&env('DODO_PAYMENTS_PRODUCT_ID'));

/** Test keys only work against the test host and live keys against the live host. */
const apiBase=()=>env('DODO_PAYMENTS_API_KEY').startsWith('dodo_live_')?'https://live.dodopayments.com':'https://test.dodopayments.com';

/** Amounts people can pay, in US dollars. The product's minimum in the Dodo dashboard must be $1 or lower. */
export const MIN_AMOUNT=1;
export const MAX_AMOUNT=10000;
export const PRESET_AMOUNTS=[5,10,25,50,100];

export type PaymentRequest={amountCents:number;name:string;email:string;note:string};

/** Checks what the form sent. Amounts arrive in dollars and leave in cents, the unit Dodo expects. */
export function validatePayment(body:Record<string,unknown>):{payment:PaymentRequest}|{error:string;field:string}{
  const amount=Number(body.amount);
  if(!Number.isFinite(amount)||amount<MIN_AMOUNT) return {error:`Please enter an amount of at least $${MIN_AMOUNT}.`,field:'amount'};
  if(amount>MAX_AMOUNT) return {error:`For payments over $${MAX_AMOUNT.toLocaleString('en-US')}, please contact us and we'll send an invoice.`,field:'amount'};
  const text=(value:unknown,max:number)=>typeof value==='string'?value.trim().slice(0,max):'';
  const email=text(body.email,254).toLowerCase();
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return {error:'Please check your email address.',field:'email'};
  return {payment:{amountCents:Math.round(amount*100),name:text(body.name,100),email,note:text(body.note,500)}};
}

/** Creates a Dodo checkout session and returns the hosted checkout page to send the buyer to. */
export async function createCheckout(payment:PaymentRequest,returnUrl:string,reference:string){
  const body={
    product_cart:[{product_id:env('DODO_PAYMENTS_PRODUCT_ID'),quantity:1,amount:payment.amountCents}],
    ...(payment.email?{customer:{email:payment.email,...(payment.name?{name:payment.name}:{})}}:{}),
    return_url:returnUrl,
    metadata:{veyra_payment:reference,...(payment.note?{note:payment.note}:{})},
  };
  const response=await fetch(apiBase()+'/checkouts',{
    method:'POST',
    headers:{Authorization:'Bearer '+env('DODO_PAYMENTS_API_KEY'),'Content-Type':'application/json'},
    body:JSON.stringify(body),
    signal:AbortSignal.timeout(15000),
  });
  const result=await response.json().catch(()=>({})) as {session_id?:string;checkout_url?:string;message?:string};
  if(!response.ok||!result.checkout_url) throw new Error(`Dodo checkout failed (${response.status}): ${result.message||JSON.stringify(result).slice(0,300)}`);
  return {sessionId:result.session_id||'',checkoutUrl:result.checkout_url};
}

/** Verifies a webhook from Dodo (Standard Webhooks: HMAC-SHA256 over "id.timestamp.body", signed with the whsec_ secret). */
export function verifyWebhook(rawBody:string,headers:Headers){
  const secret=env('DODO_PAYMENTS_WEBHOOK_SECRET');
  const id=headers.get('webhook-id'),timestamp=headers.get('webhook-timestamp'),signatures=headers.get('webhook-signature');
  if(!secret||!id||!timestamp||!signatures) return false;
  // Refuse old deliveries so a captured request can't be replayed later.
  const seconds=Number(timestamp);
  if(!Number.isFinite(seconds)||Math.abs(Date.now()/1000-seconds)>5*60) return false;
  const expected=createHmac('sha256',Buffer.from(secret.replace(/^whsec_/,''),'base64')).update(`${id}.${timestamp}.${rawBody}`).digest();
  return signatures.split(' ').some(entry=>{
    const [version,signature]=entry.split(',');
    if(version!=='v1'||!signature) return false;
    const given=Buffer.from(signature,'base64');
    return given.length===expected.length&&timingSafeEqual(given,expected);
  });
}

/** "$25.00", "₹1,500.00": amounts from Dodo are in the smallest unit of the currency. */
export function formatAmount(cents:number,currency:string){
  try{return new Intl.NumberFormat('en-US',{style:'currency',currency:currency||'USD'}).format(cents/100);}
  catch{return `${(cents/100).toFixed(2)} ${currency}`;}
}
