import {NextResponse} from 'next/server';
import {clientIp,rateLimit,siteUrl} from '@/lib/auth';
import {databaseConfigured,errorCode,query} from '@/lib/db';
import {createCheckout,paymentsConfigured,validatePayment} from '@/lib/payments';

/**
 * Starts a payment from the /pay form: records it, asks Dodo Payments for a checkout session and returns the hosted
 * checkout page. The browser goes there to pay; the result arrives later at /api/payments/webhook.
 */
export async function POST(request:Request){
  if(!paymentsConfigured()) return NextResponse.json({error:'Online payments are not switched on yet. Please contact us and we will send you a payment link.'},{status:503});
  const body=await request.json().catch(()=>null) as Record<string,unknown>|null;
  if(!body) return NextResponse.json({error:'Please choose an amount.',field:'amount'},{status:400});
  // Hidden field that only bots fill in.
  if(typeof body.website==='string'&&body.website.trim()) return NextResponse.json({error:'Please try again.'},{status:400});
  const checked=validatePayment(body);
  if('error' in checked) return NextResponse.json({error:checked.error,field:checked.field},{status:400});
  if(!rateLimit('pay-ip:'+clientIp(request),10,60*60*1000)) return NextResponse.json({error:'Too many attempts. Please wait a few minutes and try again.'},{status:429});
  const payment=checked.payment;

  // Record the attempt first, so the webhook can match the result to it. Payments still work if the database is down.
  let reference='';
  if(databaseConfigured()){
    try{
      const result=await query<{insertId:number}>('INSERT INTO payments (amount,currency,name,email,note) VALUES (?,?,?,?,?)',[payment.amountCents,'USD',payment.name,payment.email,payment.note]);
      reference=String(result.insertId||'');
    }catch(error){console.error('[veyra] payment record failed:',errorCode(error),error);}
  }

  try{
    const checkout=await createCheckout(payment,siteUrl(request)+'/pay/thanks',reference);
    if(reference&&checkout.sessionId) await query('UPDATE payments SET checkout_session_id=? WHERE id=?',[checkout.sessionId,reference]).catch(()=>{});
    return NextResponse.json({url:checkout.checkoutUrl},{headers:{'Cache-Control':'no-store'}});
  }catch(error){
    console.error('[veyra] checkout failed:',error);
    if(reference) await query("UPDATE payments SET status='error' WHERE id=?",[reference]).catch(()=>{});
    return NextResponse.json({error:'We could not open the payment page. Please try again in a minute.'},{status:502});
  }
}
