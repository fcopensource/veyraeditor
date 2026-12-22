import {NextResponse} from 'next/server';
import {databaseConfigured,errorCode,query} from '@/lib/db';
import {mailConfigured,paymentsInbox,sendPaymentNotification} from '@/lib/mail';
import {verifyWebhook} from '@/lib/payments';

/** The payment events we record, and the status each one sets. */
const STATUS:Record<string,string>={
  'payment.succeeded':'succeeded',
  'payment.failed':'failed',
  'payment.processing':'processing',
  'payment.cancelled':'cancelled',
};

type PaymentData={payment_id?:string;total_amount?:number;currency?:string;status?:string;customer?:{email?:string;name?:string};metadata?:Record<string,unknown>};

/**
 * Dodo Payments calls this after a payment changes state. The signature is checked against the raw body before
 * anything is trusted. Dodo retries until it gets a 2xx, and the same event can arrive twice, so every step is
 * safe to repeat and the team is emailed only the first time a payment succeeds.
 */
export async function POST(request:Request){
  const raw=await request.text();
  if(!verifyWebhook(raw,request.headers)) return NextResponse.json({error:'Invalid signature.'},{status:401});
  const event=JSON.parse(raw) as {type?:string;data?:PaymentData};
  const status=STATUS[event.type||''];
  const data=event.data||{};
  if(!status||!data.payment_id) return NextResponse.json({ok:true,ignored:event.type});
  if(!databaseConfigured()){console.log('[veyra] payment',status,data.payment_id,data.total_amount,data.currency);return NextResponse.json({ok:true});}

  try{
    const reference=Number(data.metadata?.veyra_payment)||0;
    const amount=Math.max(0,Math.round(Number(data.total_amount)||0));
    const currency=String(data.currency||'USD').slice(0,3).toUpperCase();
    const email=String(data.customer?.email||'').slice(0,254);
    const name=String(data.customer?.name||'').slice(0,100);

    // Find the row: the one /api/payments/checkout created, or one from an earlier event for this payment.
    const rows=await query<{id:number;status:string;note:string;name:string;email:string}[]>(
      'SELECT id,status,note,name,email FROM payments WHERE payment_id=? OR id=? ORDER BY payment_id=? DESC LIMIT 1',[data.payment_id,reference,data.payment_id]);
    const row=rows[0];
    if(row?.status==='succeeded') return NextResponse.json({ok:true}); // Already recorded; never downgrade a success.

    let id:number;
    if(row){
      id=row.id;
      await query("UPDATE payments SET payment_id=?,status=?,amount=IF(?>0,?,amount),currency=?,email=IF(email='',?,email),name=IF(name='',?,name) WHERE id=? AND status<>'succeeded'",
        [data.payment_id,status,amount,amount,currency,email,name,id]);
    }else{
      // A payment that didn't start on /pay, such as a payment link shared from the Dodo dashboard.
      const result=await query<{insertId:number}>("INSERT INTO payments (payment_id,status,amount,currency,name,email,note) VALUES (?,?,?,?,?,?,'') ON DUPLICATE KEY UPDATE status=IF(status='succeeded',status,VALUES(status))",
        [data.payment_id,status,amount,currency,name,email]);
      id=Number(result.insertId)||0;
    }

    if(status==='succeeded'&&mailConfigured()&&paymentsInbox().length){
      await sendPaymentNotification({id,paymentId:data.payment_id,amount,currency,name:row?.name||name,email:row?.email||email,note:row?.note||String(data.metadata?.note||'')})
        .catch(error=>console.error('[veyra] payment email failed:',error));
    }
    return NextResponse.json({ok:true});
  }catch(error){
    // A 5xx makes Dodo retry the delivery later.
    console.error('[veyra] payment webhook failed:',errorCode(error),error);
    return NextResponse.json({error:'Could not record the payment.'},{status:500});
  }
}
