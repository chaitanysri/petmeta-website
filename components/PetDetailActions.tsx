'use client';

import {useEffect,useRef,useState} from 'react';
import {Check,Copy,Heart,Mail,Maximize2,ShoppingBag,X} from 'lucide-react';
import PetPortrait from './PetPortrait';
import {CONTACT} from '@/lib/site-links';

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
  const [mail,setMail]=useState<{href:string;text:string}|null>(null);
  const [copied,setCopied]=useState(false);
  const price='\u20B9'+pet.price.toLocaleString('en-IN');

  useEffect(()=>{
    const d=dialog.current;
    if(!d)return;
    if(!d.open)d.showModal();
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=prev;if(d.open)d.close();};
  },[]);

  function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const f=new FormData(e.currentTarget);
    const v=(k:string)=>String(f.get(k)||'').trim();
    const text=[
      'Hello PetMeta,','',
      'I would like to buy this pet:',
      pet.name+' ('+pet.species+(pet.breed&&pet.breed!==pet.name?', '+pet.breed:'')+')',
      'Age: '+pet.ageLabel+' | Gender: '+pet.gender,
      'Listed price: '+price,
      'Profile: '+window.location.href,'',
      'About me',
      'Name: '+v('name'),'Phone: '+v('phone'),'Email: '+v('email'),'City: '+v('city'),
      ...(v('message')?['',v('message')]:[]),'',
      'Sent from PetMeta',
    ].join('\r\n');
    const href='mailto:'+CONTACT.email+'?subject='+encodeURIComponent('PetMeta buy request: '+pet.name)+'&body='+encodeURIComponent(text);
    setMail({href,text});
    window.location.href=href;
  }

  async function copy(){
    try{await navigator.clipboard.writeText(mail?.text||'');setCopied(true);setTimeout(()=>setCopied(false),2500);}catch{}
  }

  return <dialog ref={dialog} className="rh rh-buy" aria-labelledby="pb-title"
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===dialog.current)onClose();}}>
    <div className="rh-card">
      <div className="rh-head">
        <div>
          <h2 id="pb-title">{mail?'Request ready':'Buy '+pet.name}</h2>
          <p>{mail?'One last step to reach the PetMeta team.':'Tell us how to reach you. No payment is taken now.'}</p>
        </div>
        <button type="button" className="rh-close" aria-label="Close" onClick={onClose}><X size={20} aria-hidden="true"/></button>
      </div>

      {mail?<>
        <div className="rh-body rh-done rh-single">
          <p className="rh-message-soft">Your email app should have opened with the request filled in. Press <b>Send</b> to deliver it. If nothing opened, use the buttons below. No payment has been taken.</p>
          <h3>What happens next</h3>
          <ol className="rh-steps">{BUY_STEPS.map((s,i)=><li key={s}><span aria-hidden="true">{i+1}</span>{s}</li>)}</ol>
        </div>
        <div className="rh-foot">
          <div className="rh-actions">
            <button type="button" className="rh-cancel" onClick={copy}>{copied?<Check size={16} aria-hidden="true"/>:<Copy size={16} aria-hidden="true"/>} {copied?'Copied':'Copy request'}</button>
            <a className="rh-save" href={mail.href}><Mail size={17} aria-hidden="true"/> Open email again</a>
            <button type="button" className="rh-cancel" onClick={onClose}>Done</button>
          </div>
        </div>
      </>:<form onSubmit={submit} className="rh-form">
        <div className="rh-body rh-single">
          <p className="rh-message-soft">{pet.name} is shown at <b>{price}</b>. This is an illustrative price, and the PetMeta team confirms availability and the final price before you pay anything.</p>
          <div className="rh-grid">
            <label>Your name<input name="name" required maxLength={80} autoComplete="name"/></label>
            <label>Phone<input name="phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel"/></label>
            <label>Email<input name="email" type="email" required autoComplete="email"/></label>
            <label>City<input name="city" required maxLength={80} autoComplete="address-level2"/></label>
            <label className="rh-wide">Message <small>optional</small><textarea name="message" rows={3} maxLength={600} placeholder={'Anything you would like to ask about '+pet.name+'?'}/></label>
          </div>
        </div>
        <div className="rh-foot">
          <label className="rh-consent"><input type="checkbox" required/><span>I understand PetMeta will contact me to confirm availability, and that I pay only after meeting the pet.</span></label>
          <div className="rh-actions">
            <button type="button" className="rh-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="rh-save"><ShoppingBag size={17} aria-hidden="true"/> Send request</button>
          </div>
        </div>
      </form>}
    </div>
  </dialog>;
}
