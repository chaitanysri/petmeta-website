'use client';

import {useEffect,useRef,useState} from 'react';
import {Camera,Check,Gift,ImagePlus,ShieldCheck,Tag,X} from 'lucide-react';

type Props={
  photo:string;
  message:string;
  onUpload:(file?:File)=>void;
  onClearPhoto:()=>void;
  onSubmit:(e:React.FormEvent<HTMLFormElement>)=>void;
  onClose:()=>void;
};

export default function RehomeDialog({photo,message,onUpload,onClearPhoto,onSubmit,onClose}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const fileInput=useRef<HTMLInputElement>(null);
  const [kind,setKind]=useState<'Adoption'|'Sale'>('Adoption');
  const [about,setAbout]=useState('');
  const [over,setOver]=useState(false);

  useEffect(()=>{
    const d=dialog.current;
    if(!d)return;
    if(!d.open)d.showModal();
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=prev;if(d.open)d.close();};
  },[]);

  return <dialog ref={dialog} className="rh" aria-labelledby="rh-title"
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===dialog.current)onClose();}}>
    <form className="rh-card" onSubmit={onSubmit}>
      <div className="rh-head">
        <div>
          <h2 id="rh-title">Rehome a pet</h2>
          <p>Tell adopters about them. It takes about two minutes.</p>
        </div>
        <button type="button" className="rh-close" aria-label="Close" onClick={onClose}><X size={20} aria-hidden="true"/></button>
      </div>

      <div className="rh-body">
        <div className="rh-photo-wrap">
          <div className={`rh-drop${over?' is-over':''}${photo?' has-photo':''}`}
            onDragOver={e=>{e.preventDefault();setOver(true);}} onDragLeave={()=>setOver(false)}
            onDrop={e=>{e.preventDefault();setOver(false);onUpload(e.dataTransfer.files?.[0]);}}>
            {photo?<img src={photo} alt="Preview of the pet photo you chose"/>
              :<button type="button" className="rh-drop-btn" onClick={()=>fileInput.current?.click()}>
                <span className="rh-drop-icon" aria-hidden="true"><ImagePlus size={26}/></span>
                <b>Add a photo of your pet</b>
                <small>Drag one here or tap to choose. JPG or PNG, up to 4 MB.</small>
              </button>}
            <input ref={fileInput} type="file" accept="image/*" hidden onChange={e=>{onUpload(e.target.files?.[0]);e.target.value='';}}/>
          </div>
          {photo?<div className="rh-photo-actions">
            <button type="button" onClick={()=>fileInput.current?.click()}><Camera size={15} aria-hidden="true"/> Change photo</button>
            <button type="button" onClick={onClearPhoto}>Remove</button>
          </div>:<p className="rh-why"><ShieldCheck size={15} aria-hidden="true"/> A real photo is required. It lets adopters see who they’re meeting and keeps stock pictures off PetMeta.</p>}
        </div>

        <div className="rh-fields">
          <fieldset className="rh-kind">
            <legend>Listing type</legend>
            <label className={kind==='Adoption'?'is-on':''}><input type="radio" name="kind" value="Adoption" checked={kind==='Adoption'} onChange={()=>setKind('Adoption')}/><Gift size={16} aria-hidden="true"/> Adoption <small>Free</small></label>
            <label className={kind==='Sale'?'is-on':''}><input type="radio" name="kind" value="Sale" checked={kind==='Sale'} onChange={()=>setKind('Sale')}/><Tag size={16} aria-hidden="true"/> Sale</label>
          </fieldset>

          <div className="rh-grid">
            <label>Pet name<input name="name" required maxLength={70} autoComplete="off"/></label>
            <label>Species<select name="species" defaultValue="Dog"><option>Dog</option><option>Cat</option><option>Rabbit</option><option>Tortoise</option></select></label>
            <label>Breed<input name="breed" required maxLength={80} autoComplete="off" placeholder="e.g. Indian pariah"/></label>
            <label>Age<input name="age" required maxLength={30} autoComplete="off" placeholder="e.g. 1 year"/></label>
            <label>City<input name="city" required maxLength={80} autoComplete="address-level2"/></label>
            {kind==='Sale'&&<label>Price (₹)<input name="price" type="number" min="0" max="1000000" defaultValue="0" required inputMode="numeric"/></label>}
            <label className={kind==='Sale'?'rh-wide':''}>Contact email<input name="contact" type="email" required autoComplete="email" placeholder="adopters will email you here"/></label>
            <label className="rh-wide">About your pet
              <textarea name="description" required minLength={15} maxLength={1500} rows={3} value={about} onChange={e=>setAbout(e.target.value)} placeholder="Personality, habits, health, why you’re rehoming…"/>
              <small>{about.length<15?`${15-about.length} more characters needed`:`${about.length}/1500`}</small>
            </label>
          </div>
        </div>
      </div>

      <div className="rh-foot">
        {message&&<p className="rh-message" role="alert">{message}</p>}
        <label className="rh-consent"><input type="checkbox" required/><span>I own this pet or am allowed to rehome them, and the details are accurate.</span></label>
        <div className="rh-actions">
          <button type="button" className="rh-cancel" onClick={onClose}>Cancel</button>
          <button type="submit" className="rh-save"><Check size={17} aria-hidden="true"/> Save listing draft</button>
        </div>
        <p className="rh-fine">Saved on this device first. You can publish it from the pet’s page once you’re signed in.</p>
      </div>
    </form>
  </dialog>;
}
