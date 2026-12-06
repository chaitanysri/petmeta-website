'use client';

import {useEffect,useRef} from 'react';
import {ArrowLeft,Check,Heart,HeartHandshake,Mail,MapPin,PawPrint,Trash2,UploadCloud,X} from 'lucide-react';
import type {ProductDetailItem} from './ProductDetails';
import {PetPhoto,badge,cleanName} from './AdoptionView';

type Item=ProductDetailItem;
type Props={
  item:Item;
  others:Item[];
  saved:boolean;
  message:string;
  publishing:boolean;
  ownsPublished:boolean;
  onClose:()=>void;
  onSave:()=>void;
  onOpen:(item:Item)=>void;
  onAdopt:()=>void;
  onPublish:()=>void;
  onRemoveDraft:()=>void;
  onRemovePublished:()=>void;
};

const CHECKS=[
  'Meet the pet in person before you decide.',
  'Ask about health, vaccinations and temperament.',
  'Confirm adoption terms directly with the caregiver.',
];
const real=(v?:string)=>v&&!/^(example profile|photo example|not listed|no live listing)$/i.test(v)?v:'';

export default function AdoptionDetail({item,others,saved,message,publishing,ownsPublished,onClose,onSave,onOpen,onAdopt,onPublish,onRemoveDraft,onRemovePublished}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const name=cleanName(item.name);
  const example=!item.published&&!item.local;
  const canAdopt=example||(!!item.published&&!ownsPublished);
  const facts=[['Species',item.species],['Breed',item.breed],['Age',real(item.age)],['Location',real(item.city)]].filter(([,v])=>v) as [string,string][];

  useEffect(()=>{
    const d=dialog.current;
    if(!d)return;
    if(!d.open)d.showModal();
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    d.scrollTo({top:0});
    return()=>{document.body.style.overflow=prev;if(d.open)d.close();};
  },[item.id]);

  return <dialog ref={dialog} className="add" aria-label={`${name}, ${item.species.toLowerCase()} for adoption`}
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===dialog.current)onClose();}}>
    <div className="add-sheet">
      <div className="add-bar">
        <button type="button" className="add-back" onClick={onClose}><ArrowLeft size={17} aria-hidden="true"/> All pets</button>
        <div className="add-bar-right">
          <button type="button" className={`add-save${saved?' is-on':''}`} aria-pressed={saved} onClick={onSave}><Heart size={17} fill={saved?'currentColor':'none'} aria-hidden="true"/> {saved?'Saved':'Save'}</button>
          <button type="button" className="add-close" aria-label="Close" onClick={onClose}><X size={20} aria-hidden="true"/></button>
        </div>
      </div>

      <div className="add-grid">
        <div className="add-media">
          <div className={`add-arch ad-${item.species.toLowerCase()}`}>
            <PetPhoto src={item.image} alt={`${name}, ${item.species.toLowerCase()}`}/>
            <span className="ad-badge">{badge(item)}</span>
          </div>
          {others.length>0&&<div className="add-others">
            <p>More pets to meet</p>
            <ul>{others.map(o=><li key={o.id}><button type="button" onClick={()=>onOpen(o)} aria-label={`View ${cleanName(o.name)}`}>{o.image?<img src={o.image} alt=""/>:<PawPrint size={20} aria-hidden="true"/>}<span>{cleanName(o.name)}</span></button></li>)}</ul>
          </div>}
        </div>

        <div className="add-info">
          <p className="add-kicker">{item.species}{item.breed?`, ${item.breed.toLowerCase()}`:''}</p>
          <h2 className="add-name">{name}</h2>
          <p className={`add-status${example?' is-example':''}`}><span aria-hidden="true"/>{example?'Example profile, not a real listing':'Looking for a home'}</p>

          {facts.length>0&&<dl className="add-facts">{facts.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{k==='Location'&&<MapPin size={14} aria-hidden="true"/>}{v}</dd></div>)}</dl>}

          <section className="add-about"><h3>About {name}</h3><p>{item.description}</p></section>

          {canAdopt&&<section className="add-cta">
            <p>{example?`${name} is an example profile, so requests here aren’t sent to a real caregiver. Try it to see how adopting works.`:'Send a request and the caregiver will reply by email or phone to arrange a meeting.'}</p>
            <div className="add-cta-row">
              <button type="button" className="ad-btn ad-btn-primary" onClick={onAdopt}><HeartHandshake size={17} aria-hidden="true"/> Adopt {name}</button>
              {!example&&item.contact&&<a className="ad-btn ad-btn-quiet" href={`mailto:${item.contact}?subject=${encodeURIComponent('PetMeta adoption enquiry: '+name)}`}><Mail size={17} aria-hidden="true"/> Email caregiver</a>}
              {example&&<button type="button" className="ad-btn ad-btn-quiet" onClick={onClose}>Browse pets</button>}
            </div>
          </section>}
          {(item.local||ownsPublished)&&<section className="add-cta">
            {item.local&&<>
              <p>Publishing makes this pet’s photo, city and contact email visible to website visitors.</p>
              <div className="add-cta-row">
                <button type="button" className="ad-btn ad-btn-primary" disabled={publishing} onClick={onPublish}><UploadCloud size={17} aria-hidden="true"/> {publishing?'Publishing…':'Publish listing'}</button>
                <button type="button" className="ad-btn ad-btn-quiet" onClick={onRemoveDraft}><Trash2 size={16} aria-hidden="true"/> Remove draft</button>
              </div>
            </>}
            {ownsPublished&&<><p>This is your listing. Adopters will email you directly.</p><button type="button" className="ad-btn ad-btn-quiet" onClick={onRemovePublished}><Trash2 size={16} aria-hidden="true"/> Remove my listing</button></>}
          </section>}
          {message&&<p className="add-message" role="status">{message}</p>}

          <section className="add-check"><h3>Before you say yes</h3><ul>{CHECKS.map(c=><li key={c}><Check size={16} aria-hidden="true"/>{c}</li>)}</ul></section>
        </div>
      </div>
    </div>
  </dialog>;
}
