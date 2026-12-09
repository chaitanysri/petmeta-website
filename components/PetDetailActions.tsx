'use client';

import {useEffect,useRef,useState} from 'react';
import {Heart,Mail,Maximize2,ShoppingBag,X} from 'lucide-react';
import PetPortrait from './PetPortrait';
import {CONTACT} from '@/lib/site-links';
import {addDoc,collection,serverTimestamp} from 'firebase/firestore';
import {db} from '@/lib/firebase';

export function PetSave({id}:{id:string}){
  const [saved,setSaved]=useState(false);
  useEffect(()=>{
    const sync=()=>{
      try{
        const ids=JSON.parse(localStorage.getItem('pm-market-saved')||'[]');
        setSaved(Array.isArray(ids)&&ids.includes(id));
      }catch{}
    };
    sync();
    window.addEventListener('pm-store-change',sync);
    return()=>window.removeEventListener('pm-store-change',sync);
  },[id]);

  function toggleSave(){
    try{
      const ids=JSON.parse(localStorage.getItem('pm-market-saved')||'[]');
      const current:string[]=Array.isArray(ids)?ids:[];
      const selected=current.includes(id);
      // Fixed: the old callback shadowed `id` (`id=>id!==id`), so un-saving wiped the whole list.
      const next=selected?current.filter(savedId=>savedId!==id):[...current,id];
      localStorage.setItem('pm-market-saved',JSON.stringify(next));
      setSaved(!selected);
      window.dispatchEvent(new Event('pm-store-change'));
    }catch{}
  }

  return <button type="button" className="pdp-save" onClick={toggleSave} aria-pressed={saved}>
    <Heart size={20} fill={saved?'currentColor':'none'} aria-hidden="true"/>
    {saved?'Saved to wishlist':'Add to wishlist'}
  </button>;
}

export function PetZoom({pet}:{pet:{id:string;name:string;image:string}}){
  const zoom=useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="pdp-zoom" onClick={()=>zoom.current?.showModal()} aria-label={`Enlarge photo of ${pet.name}`}><Maximize2 size={20}/></button>
    <dialog ref={zoom} className="pdp-lightbox" aria-label={`Enlarged photo of ${pet.name}`} onClick={event=>{if(event.target===event.currentTarget)zoom.current?.close();}}>
      <button type="button" onClick={()=>zoom.current?.close()} aria-label="Close enlarged photo"><X/></button>
      <PetPortrait pet={pet}/>
    </dialog>
  </>;
}

type BuyPet={id:string;name:string;species:string;breed:string;price:number;ageLabel:string;gender:string};
const BUY_STEPS=[
  'The PetMeta team reads your request and replies by email or phone.',
  'They confirm the pet is available and share the verified details and health records.',
  'You meet the pet, agree the final price, and pay only after that.',
];

export function PetBuyNow({pet}:{pet:BuyPet}){
  const [open,setOpen]=useState(false);
  return <>
    <button type="button" className="pdp-buynow" onClick={()=>setOpen(true)}><ShoppingBag size={20} aria-hidden="true"/> Buy now</button>
    {open&&<PetBuyDialog pet={pet} onClose={()=>setOpen(false)}/>}
  </>;
}

function PetBuyDialog({pet,onClose}:{pet:BuyPet;onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [sent,setSent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [fallback,setFallback]=useState('');
  const price='\u20B9'+pet.price.toLocaleString('en-IN');

  useEffect(()=>{
    const d=dialog.current;
    if(!d)return;
    if(!d.open)d.showModal();
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=prev;if(d.open)d.close();};
  },[]);

  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy)return;
    const f=new FormData(e.currentTarget);
    const v=(k:string)=>String(f.get(k)||'').trim();
    const data={name:v('name'),phone:v('phone'),email:v('email').toLowerCase(),city:v('city'),message:v('message')};
    const text=[
      'Hello PetMeta,','',
      'I would like to buy this pet:',
      pet.name+' ('+pet.species+(pet.breed&&pet.breed!==pet.name?', '+pet.breed:'')+')',
      'Age: '+pet.ageLabel+' | Gender: '+pet.gender,
      'Listed price: '+price,
      'Profile: '+window.location.href,'',
      'About me',
      'Name: '+data.name,'Phone: '+data.phone,'Email: '+data.email,'City: '+data.city,
      ...(data.message?['',data.message]:[]),'',
      'Sent from PetMeta',
    ].join('\r\n');
    const mailto='mailto:'+CONTACT.email+'?subject='+encodeURIComponent('PetMeta buy request: '+pet.name)+'&body='+encodeURIComponent(text);
    setError('');setFallback('');setBusy(true);
    const record={petId:pet.id,petName:pet.name,species:pet.species,breed:pet.breed,price:pet.price,ageLabel:pet.ageLabel,gender:pet.gender,...data,pageUrl:window.location.href};
    try{
      await addDoc(collection(db,'buyRequests'),{...record,status:'new',createdAt:serverTimestamp()});
      fetch('/api/buy-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(record)}).catch(()=>{});
      setSent(true);
    }catch{
      setError('We could not send your request right now. Please try again, or email us instead.');
      setFallback(mailto);
    }finally{
      setBusy(false);
    }
  }

  return <dialog ref={dialog} className="rh rh-buy" aria-labelledby="pb-title"
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===dialog.current)onClose();}}>
    <div className="rh-card">
      <div className="rh-head">
        <div>
          <h2 id="pb-title">{sent?'Request sent':'Buy '+pet.name}</h2>
          <p>{sent?'The PetMeta team has your details.':'Tell us how to reach you. No payment is taken now.'}</p>
        </div>
        <button type="button" className="rh-close" aria-label="Close" onClick={onClose}><X size={20} aria-hidden="true"/></button>
      </div>

      {sent?<>
        <div className="rh-body rh-done rh-single">
          <p className="rh-message-soft">Thank you! We have received your request for {pet.name}. We will contact you on the phone number or email you gave. No payment has been taken.</p>
          <h3>What happens next</h3>
          <ol className="rh-steps">{BUY_STEPS.map((s,i)=><li key={s}><span aria-hidden="true">{i+1}</span>{s}</li>)}</ol>
        </div>
        <div className="rh-foot">
          <div className="rh-actions">
            <button type="button" className="rh-save" onClick={onClose}>Done</button>
          </div>
        </div>
      </>:<form onSubmit={submit} className="rh-form">
        <div className="rh-body rh-single">
          <p className="rh-message-soft">{pet.name} is shown at <b>{price}</b>. This is an illustrative price, and the PetMeta team confirms availability and the final price before you pay anything.</p>
          <div className="rh-grid">
            <label>Your name<input name="name" required maxLength={80} autoComplete="name"/></label>
            <label>Phone<input name="phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel"/></label>
            <label>Email<input name="email" type="email" required maxLength={160} autoComplete="email"/></label>
            <label>City<input name="city" required maxLength={80} autoComplete="address-level2"/></label>
            <label className="rh-wide">Message <small>optional</small><textarea name="message" rows={3} maxLength={600} placeholder={'Anything you would like to ask about '+pet.name+'?'}/></label>
          </div>
          {error&&<p className="rh-message" role="alert">{error}{fallback&&<> <a href={fallback}><Mail size={14} aria-hidden="true"/> Email us instead</a></>}</p>}
        </div>
        <div className="rh-foot">
          <label className="rh-consent"><input type="checkbox" required/><span>I understand PetMeta will contact me to confirm availability, and that I pay only after meeting the pet.</span></label>
          <div className="rh-actions">
            <button type="button" className="rh-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="rh-save" disabled={busy}><ShoppingBag size={17} aria-hidden="true"/> {busy?'Sending...':'Send request'}</button>
          </div>
        </div>
      </form>}
    </div>
  </dialog>;
}
