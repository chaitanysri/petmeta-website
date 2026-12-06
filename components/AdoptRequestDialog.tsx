'use client';

import {useEffect,useRef,useState} from 'react';
import {Check,Copy,HeartHandshake,Mail,X} from 'lucide-react';
import type {ProductDetailItem} from './ProductDetails';
import {cleanName} from './AdoptionView';

type Item=ProductDetailItem;
const STEPS=[
  'The caregiver reads your request and replies by email or phone.',
  'You meet the pet in person and ask anything you like.',
  'You both agree the terms and the pet comes home with you.',
];

export default function AdoptRequestDialog({item,onClose}:{item:Item;onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const name=cleanName(item.name);
  const example=!item.published&&!item.local;
  const [mail,setMail]=useState<{href:string;text:string}|null>(null);
  const [copied,setCopied]=useState(false);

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
      'Hello,','',
      `I would like to adopt ${name} (${item.species.toLowerCase()}), listed on PetMeta.`,'',
      'About me',
      `Name: ${v('name')}`,`Phone: ${v('phone')}`,`Email: ${v('email')}`,`City: ${v('city')}`,
      `Home: ${v('home')}`,`Other pets at home: ${v('pets')}`,`Experience with pets: ${v('experience')}`,
      ...(v('message')?['',v('message')]:[]),'',
      'Sent from PetMeta',
    ].join('\r\n');
    const href=`mailto:${item.contact||''}?subject=${encodeURIComponent('PetMeta adoption request: '+name)}&body=${encodeURIComponent(text)}`;
    setMail({href,text});
    if(!example&&item.contact)window.location.href=href;
  }

  async function copy(){
    try{await navigator.clipboard.writeText(mail?.text||'');setCopied(true);setTimeout(()=>setCopied(false),2500);}catch{}
  }

  return <dialog ref={dialog} className="rh rh-narrow" aria-labelledby="ar-title"
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===dialog.current)onClose();}}>
    <div className="rh-card">
      <div className="rh-head">
        <div>
          <h2 id="ar-title">{mail?'Request ready':`Adopt ${name}`}</h2>
          <p>{mail?(example?'Here is what would happen next.':'One last step to reach the caregiver.'):'Tell the caregiver a little about you and your home.'}</p>
        </div>
        <button type="button" className="rh-close" aria-label="Close" onClick={onClose}><X size={20} aria-hidden="true"/></button>
      </div>

      {mail?<>
        <div className="rh-body rh-done">
          {example
            ?<p className="rh-message-soft">{name} is an example profile, so nothing was sent. On a real listing, your request goes to the caregiver by email.</p>
            :<p className="rh-message-soft">Your email app should have opened with the request filled in. Press <b>Send</b> to deliver it. If nothing opened, use the buttons below.</p>}
          <h3>What happens next</h3>
          <ol className="rh-steps">{STEPS.map((s,i)=><li key={s}><span aria-hidden="true">{i+1}</span>{s}</li>)}</ol>
        </div>
        <div className="rh-foot">
          <div className="rh-actions">
            {!example&&<>
              <button type="button" className="rh-cancel" onClick={copy}>{copied?<Check size={16} aria-hidden="true"/>:<Copy size={16} aria-hidden="true"/>} {copied?'Copied':'Copy request'}</button>
              <a className="rh-save" href={mail.href}><Mail size={17} aria-hidden="true"/> Open email again</a>
            </>}
            <button type="button" className={example?'rh-save':'rh-cancel'} onClick={onClose}>Done</button>
          </div>
        </div>
      </>:<form onSubmit={submit} className="rh-form">
        <div className="rh-body">
          <div className="rh-grid">
            <label>Your name<input name="name" required maxLength={80} autoComplete="name"/></label>
            <label>Phone<input name="phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel"/></label>
            <label>Email<input name="email" type="email" required autoComplete="email"/></label>
            <label>City<input name="city" required maxLength={80} autoComplete="address-level2"/></label>
            <label>Your home<select name="home" defaultValue="House with a garden"><option>House with a garden</option><option>House without a garden</option><option>Apartment</option><option>Rented home</option></select></label>
            <label>Other pets at home<select name="pets" defaultValue="No other pets"><option>No other pets</option><option>Dog(s)</option><option>Cat(s)</option><option>Other animals</option></select></label>
            <label className="rh-wide">Experience with pets<select name="experience" defaultValue="Had pets before"><option>First-time owner</option><option>Had pets before</option><option>Very experienced</option></select></label>
            <label className="rh-wide">Message to the caregiver <small className="rh-opt">optional</small><textarea name="message" rows={3} maxLength={600} placeholder={`Why would ${name} be happy with you?`}/></label>
          </div>
        </div>
        <div className="rh-foot">
          <label className="rh-consent"><input type="checkbox" required/><span>I understand the caregiver will contact me, and that adoption terms are agreed directly with them.</span></label>
          <div className="rh-actions">
            <button type="button" className="rh-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="rh-save"><HeartHandshake size={17} aria-hidden="true"/> Send request</button>
          </div>
        </div>
      </form>}
    </div>
  </dialog>;
}
