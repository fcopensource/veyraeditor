import type {Metadata} from 'next';
import Link from 'next/link';
import {CheckCircle2,Clock,XCircle} from 'lucide-react';
import {ContentPage} from '@/components/ContentPage';
import {CONTACT_EMAIL} from '@/lib/site';
import '../pay.css';

export const metadata:Metadata={title:'Payment',robots:{index:false,follow:false}};

/**
 * Where Dodo Payments sends the buyer back (?payment_id=…&status=…). It only shows a message: anyone can type this
 * address, so the real record of a payment comes from the signed webhook, never from these query parameters.
 */
export default async function Thanks({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const params=await searchParams;
  const status=String(params.status||'');
  const paymentId=String(params.payment_id||'').slice(0,64);
  const failed=status==='failed'||status==='cancelled';
  const done=status==='succeeded';

  return <ContentPage path="/pay/thanks" crumb="Payment" kicker="PAYMENT"
    title={done?'Thank you!':failed?'The payment did not go through.':'Your payment is on its way.'}
    intro={done?'Your payment was successful. A receipt is on its way to your email.':failed?'Nothing was charged. You can try again, or use another card or UPI app.':'Your bank is still confirming the payment. You will get a receipt by email when it is done.'}>
    <section className="content-section">
      <div className="pay-result">
        {done?<CheckCircle2 size={44}/>:failed?<XCircle size={44}/>:<Clock size={44}/>}
        {paymentId&&<p>Payment reference: <code>{paymentId}</code></p>}
        <p>Questions about this payment? Email <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Payment '+paymentId)}`}>{CONTACT_EMAIL}</a> and include the reference above.</p>
        <div>{failed?<Link className="primary" href="/pay">Try again</Link>:<Link className="primary" href="/">Back to Veyra</Link>}</div>
      </div>
    </section>
  </ContentPage>;
}
