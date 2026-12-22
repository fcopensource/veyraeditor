'use client';
import {useState,type FormEvent} from 'react';
import {ArrowRight,LoaderCircle,Lock} from 'lucide-react';

/** The /pay form: pick or type an amount, then go to Dodo Payments' secure checkout to pay by card, UPI or wallet. */
export function PayForm({presets,min,max}:{presets:number[];min:number;max:number}){
  const [amount,setAmount]=useState<string>(String(presets[1]??presets[0]));
  const [sending,setSending]=useState(false);
  const [error,setError]=useState<{message:string;field?:string}|null>(null);

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(sending)return;
    const data=Object.fromEntries(new FormData(event.currentTarget).entries());
    setSending(true);setError(null);
    try{
      const response=await fetch('/api/payments/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,amount:Number(amount)})});
      const result=await response.json().catch(()=>({}));
      if(!response.ok||!result.url){setError({message:result.error||'Something went wrong. Please try again.',field:result.field});setSending(false);
        if(result.field)(document.getElementById('pay-'+result.field) as HTMLElement|null)?.focus();return;}
      window.location.assign(result.url); // Dodo's hosted checkout page.
    }catch{setError({message:'We could not reach the server. Check your connection and try again.'});setSending(false);}
  }

  const value=Number(amount);
  const invalid=(field:string)=>error?.field===field?{'aria-invalid':true,'aria-describedby':'pay-error'}:{};
  return <form className="pay-form" onSubmit={submit} onChange={()=>{if(error)setError(null);}} noValidate>
    <fieldset className="pay-amounts">
      <legend>Choose an amount (US dollars)</legend>
      <div>{presets.map(p=><button key={p} type="button" className={value===p?'on':''} aria-pressed={value===p} onClick={()=>{setAmount(String(p));setError(null);}}>${p}</button>)}</div>
      <label className="pay-custom"><span>Or enter your own amount</span>
        <span className="pay-input"><b>$</b><input id="pay-amount" inputMode="decimal" type="number" min={min} max={max} step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} required {...invalid('amount')}/></span>
      </label>
    </fieldset>
    <div className="pay-row">
      <label><span>Your name <small>(optional)</small></span><input id="pay-name" name="name" autoComplete="name" maxLength={100} placeholder="Priya Sharma"/></label>
      <label><span>Email <small>(for your receipt)</small></span><input id="pay-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" {...invalid('email')}/></label>
    </div>
    <label><span>What is this for? <small>(optional)</small></span><input id="pay-note" name="note" maxLength={500} placeholder="A thank-you for Veyra, or an invoice or project name"/></label>
    {/* Hidden from people; bots fill it in. */}
    <label className="pay-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
    {error&&<p className="pay-error" id="pay-error" role="alert">{error.message}</p>}
    <button className="pay-submit" type="submit" disabled={sending}>
      {sending?<><LoaderCircle size={17} className="spin"/>Opening secure checkout…</>:<>Pay{value>=min?` $${value.toLocaleString('en-US',{maximumFractionDigits:2})}`:''}<ArrowRight size={17}/></>}
    </button>
    <p className="pay-fine"><Lock size={12}/>You pay on Dodo Payments&apos; secure page. We never see your card or UPI details.</p>
  </form>;
}
