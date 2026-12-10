'use client';

import {useEffect,useMemo,useRef,useState} from 'react';
import type {FormEvent,ReactNode} from 'react';
import Link from 'next/link';
import {Camera,Check,Heart,MapPin,PawPrint,Plus,ShieldCheck,X} from 'lucide-react';
import {addDoc,collection,doc,getDocs,limit,query,serverTimestamp,where,writeBatch} from 'firebase/firestore';
import {db} from '@/lib/firebase';

type Match={id:string;name:string;species:string;breed:string;gender:string;age:string;city:string;about:string;photo:string};
const SPECIES=['Dog','Cat','Rabbit','Bird','Tortoise'];
const GENDERS=['Male','Female'];
const STEPS=[
  ['Add your pet','Share a clear photo and a few details: breed, age, health and your city.'],
  ['We review it','The PetMeta team checks every profile before it appears here.'],
  ['Say hello','Found a possible match? Send a hello and we connect the two owners.'],
  ['Meet and decide','Meet in a public place, talk it through and decide together. No pressure.'],
];
const TIPS=[
  'Only healthy adult pets with up-to-date vaccinations.',
  'Meet the other owner in a public place first.',
  'Never pay money in advance to anyone you have not met.',
  'Agree on the arrangement in writing before any mating.',
];

async function shrink(file:File):Promise<string>{
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise<HTMLImageElement>((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('bad image'));i.src=url;});
    const scale=Math.min(1,640/Math.max(img.width,img.height));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
    const ctx=c.getContext('2d');
    if(!ctx)throw new Error('no canvas');
    ctx.drawImage(img,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',0.72);
  }finally{URL.revokeObjectURL(url);}
}

function Modal({title,sub,onClose,children}:{title:string;sub:string;onClose:()=>void;children:ReactNode}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const d=ref.current;
    if(!d)return;
    if(!d.open)d.showModal();
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=prev;if(d.open)d.close();};
  },[]);
  return <dialog ref={ref} className="rh rh-lm" aria-label={title}
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===ref.current)onClose();}}>
    <div className="rh-card">
      <div className="rh-head">
        <div><h2>{title}</h2><p>{sub}</p></div>
        <button type="button" className="rh-close" aria-label="Close" onClick={onClose}><X size={20} aria-hidden="true"/></button>
      </div>
      {children}
    </div>
  </dialog>;
}

function Thanks({text,onClose}:{text:string;onClose:()=>void}){
  return <>
    <div className="rh-body rh-done rh-single">
      <p className="rh-message-soft">{text}</p>
    </div>
    <div className="rh-foot"><div className="rh-actions"><button type="button" className="rh-save" onClick={onClose}>Done</button></div></div>
  </>;
}

function AddPetDialog({onClose}:{onClose:()=>void}){
  const [photo,setPhoto]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [done,setDone]=useState(false);

  async function pick(file?:File){
    setError('');
    if(!file)return;
    if(!file.type.startsWith('image/')){setError('Please choose a photo (JPG or PNG).');return;}
    if(file.size>15*1024*1024){setError('That photo is too large. Please choose one under 15 MB.');return;}
    try{setPhoto(await shrink(file));}catch{setError('We could not read that photo. Please try another one.');}
  }

  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy)return;
    if(!photo){setError('Please add a clear photo of your pet.');return;}
    const f=new FormData(e.currentTarget);
    const v=(k:string)=>String(f.get(k)||'').trim();
    setBusy(true);setError('');
    try{
      const ref=doc(collection(db,'loveMeetPets'));
      const batch=writeBatch(db);
      batch.set(ref,{name:v('name'),species:v('species'),breed:v('breed'),gender:v('gender'),age:v('age'),city:v('city'),about:v('about'),photo,status:'pending',createdAt:serverTimestamp()});
      batch.set(doc(db,'loveMeetOwners',ref.id),{petName:v('name'),ownerName:v('owner'),phone:v('phone'),email:v('email').toLowerCase(),createdAt:serverTimestamp()});
      await batch.commit();
      setDone(true);
    }catch{
      setError('We could not save your profile right now. Please try again in a moment.');
    }finally{setBusy(false);}
  }

  return <Modal title={done?'Profile received':'Add your pet'} sub={done?'The PetMeta team will review it.':'Your phone and email stay private. Only our team can see them.'} onClose={onClose}>
    {done?<Thanks text="Thank you! Your pet's profile is with the PetMeta team. Once it is approved it will appear on this page. We will contact you if we need anything else." onClose={onClose}/>
    :<form onSubmit={submit} className="rh-form">
      <div className="rh-body rh-single">
        <div className="lm-photo-pick">
          <label className="lm-photo-drop">
            {photo?<img src={photo} alt="Your pet preview"/>:<span><Camera size={26} aria-hidden="true"/> Add a clear photo</span>}
            <input type="file" accept="image/*" onChange={e=>pick(e.target.files?.[0])}/>
          </label>
          <p className="rh-message-soft">A real, recent photo is required. It helps other owners trust the profile.</p>
        </div>
        <div className="rh-grid">
          <label>Pet's name<input name="name" required maxLength={60}/></label>
          <label>Species<select name="species" required defaultValue="">{<option value="" disabled>Choose</option>}{SPECIES.map(s=><option key={s}>{s}</option>)}</select></label>
          <label>Breed<input name="breed" required maxLength={60} placeholder="e.g. Labrador Retriever"/></label>
          <label>Gender<select name="gender" required defaultValue="">{<option value="" disabled>Choose</option>}{GENDERS.map(s=><option key={s}>{s}</option>)}</select></label>
          <label>Age<input name="age" required maxLength={30} placeholder="e.g. 3 years"/></label>
          <label>City<input name="city" required maxLength={80} autoComplete="address-level2"/></label>
          <label className="rh-wide">About your pet <small>health, nature, vaccinations</small><textarea name="about" required rows={3} maxLength={600}/></label>
          <label>Your name<input name="owner" required maxLength={80} autoComplete="name"/></label>
          <label>Phone<input name="phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel"/></label>
          <label className="rh-wide">Email<input name="email" type="email" required maxLength={160} autoComplete="email"/></label>
        </div>
        {error&&<p className="rh-message" role="alert">{error}</p>}
      </div>
      <div className="rh-foot">
        <label className="rh-consent"><input type="checkbox" required/><span>This is my own pet. It is at least one year old and its vaccinations are up to date.</span></label>
        <div className="rh-actions">
          <button type="button" className="rh-cancel" onClick={onClose}>Cancel</button>
          <button type="submit" className="rh-save" disabled={busy}><Plus size={17} aria-hidden="true"/> {busy?'Saving...':'Send for review'}</button>
        </div>
      </div>
    </form>}
  </Modal>;
}

function HelloDialog({pet,onClose}:{pet:Match;onClose:()=>void}){
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [done,setDone]=useState(false);

  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy)return;
    const f=new FormData(e.currentTarget);
    const v=(k:string)=>String(f.get(k)||'').trim();
    setBusy(true);setError('');
    try{
      await addDoc(collection(db,'loveMeetHellos'),{petId:pet.id,petName:pet.name,name:v('name'),phone:v('phone'),email:v('email').toLowerCase(),city:v('city'),message:v('message'),status:'new',createdAt:serverTimestamp()});
      setDone(true);
    }catch{
      setError('We could not send your hello right now. Please try again in a moment.');
    }finally{setBusy(false);}
  }

  return <Modal title={done?'Hello sent':'Say hello to '+pet.name} sub={done?'We will take it from here.':'We pass your hello to the owner. Your details stay private until you both agree.'} onClose={onClose}>
    {done?<Thanks text={'Thank you! The PetMeta team will contact you and '+pet.name+"'s owner and set up an introduction if you both agree. Nothing is shared without their consent."} onClose={onClose}/>
    :<form onSubmit={submit} className="rh-form">
      <div className="rh-body rh-single">
        <div className="rh-grid">
          <label>Your name<input name="name" required maxLength={80} autoComplete="name"/></label>
          <label>Phone<input name="phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel"/></label>
          <label>Email<input name="email" type="email" required maxLength={160} autoComplete="email"/></label>
          <label>City<input name="city" required maxLength={80} autoComplete="address-level2"/></label>
          <label className="rh-wide">About your pet <small>breed, age, gender, health</small><textarea name="message" required rows={4} maxLength={600}/></label>
        </div>
        {error&&<p className="rh-message" role="alert">{error}</p>}
      </div>
      <div className="rh-foot">
        <label className="rh-consent"><input type="checkbox" required/><span>My pet is a healthy adult with up-to-date vaccinations, and I will meet the other owner in a public place first.</span></label>
        <div className="rh-actions">
          <button type="button" className="rh-cancel" onClick={onClose}>Cancel</button>
          <button type="submit" className="rh-save" disabled={busy}><Heart size={17} aria-hidden="true"/> {busy?'Sending...':'Send hello'}</button>
        </div>
      </div>
    </form>}
  </Modal>;
}

export default function LoveMeet(){
  const [pets,setPets]=useState<Match[]>([]);
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState(false);
  const [species,setSpecies]=useState('All');
  const [gender,setGender]=useState('Any');
  const [adding,setAdding]=useState(false);
  const [hello,setHello]=useState<Match|null>(null);

  useEffect(()=>{
    let live=true;
    (async()=>{
      try{
        const snap=await getDocs(query(collection(db,'loveMeetPets'),where('status','==','approved'),limit(60)));
        if(!live)return;
        setPets(snap.docs.map(d=>{const x=d.data();return{id:d.id,name:String(x.name||''),species:String(x.species||''),breed:String(x.breed||''),gender:String(x.gender||''),age:String(x.age||''),city:String(x.city||''),about:String(x.about||''),photo:String(x.photo||'')};}));
      }catch{
        if(live)setLoadError(true);
      }finally{
        if(live)setLoading(false);
      }
    })();
    return()=>{live=false;};
  },[]);

  const shown=useMemo(()=>pets.filter(p=>(species==='All'||p.species===species)&&(gender==='Any'||p.gender===gender)),[pets,species,gender]);

  return <main className="lm">
    <nav className="lm-crumbs" aria-label="Breadcrumb"><Link href="/home">Home</Link><span aria-hidden="true">{'\u203A'}</span><span aria-current="page">Love Meet</span></nav>
    <header className="lm-head">
      <div>
        <h1 className="lm-title">Find a match<br/>for your pet.</h1>
        <p className="lm-lede">Meet caring pet parents near you and introduce your pet to a healthy, well-looked-after match. Every profile is checked by the PetMeta team.</p>
      </div>
      <button type="button" className="lm-btn lm-btn-primary" onClick={()=>setAdding(true)}><Plus size={18} aria-hidden="true"/> Add your pet</button>
    </header>

    <section className="lm-filters" aria-label="Filters">
      <div className="lm-chips" role="group" aria-label="Species">
        {['All',...SPECIES].map(s=><button key={s} type="button" aria-pressed={species===s} onClick={()=>setSpecies(s)}>{s}</button>)}
      </div>
      <div className="lm-chips" role="group" aria-label="Looking for">
        {['Any',...GENDERS].map(g=><button key={g} type="button" aria-pressed={gender===g} onClick={()=>setGender(g)}>{g==='Any'?'Any gender':g}</button>)}
      </div>
    </section>

    {loading?<p className="lm-note" role="status">Loading pets...</p>
    :loadError?<div className="lm-empty"><h2>We could not load the pets.</h2><p>Please check your connection and refresh the page.</p></div>
    :shown.length?<ul className="lm-grid">
      {shown.map(p=><li key={p.id} className="lm-card">
        <div className="lm-photo">{p.photo.startsWith('data:image/')?<img src={p.photo} alt={p.name+', '+p.breed}/>:<span className="lm-noimg"><PawPrint size={42} aria-hidden="true"/></span>}<span className="lm-gender">{p.gender}</span></div>
        <div className="lm-info">
          <h3>{p.name}</h3>
          <p>{p.species}{p.breed?' \u00B7 '+p.breed:''}</p>
          <p className="lm-meta">{p.age}{p.city&&<> {'\u00B7'} <MapPin size={13} aria-hidden="true"/> {p.city}</>}</p>
          {p.about&&<p className="lm-about">{p.about}</p>}
        </div>
        <button type="button" className="lm-btn lm-btn-outline" onClick={()=>setHello(p)}><Heart size={16} aria-hidden="true"/> Say hello</button>
      </li>)}
    </ul>
    :<div className="lm-empty">
      <PawPrint size={34} aria-hidden="true"/>
      <h2>{pets.length?'No matches for these filters yet.':'Be the first to add your pet.'}</h2>
      <p>{pets.length?'Try another species or gender, or add your own pet.':'New profiles appear here once the PetMeta team has approved them.'}</p>
      <button type="button" className="lm-btn lm-btn-primary" onClick={()=>setAdding(true)}><Plus size={18} aria-hidden="true"/> Add your pet</button>
    </div>}

    <section className="lm-how" aria-labelledby="lm-how-title">
      <div>
        <h2 id="lm-how-title">How Love Meet works</h2>
        <ol>{STEPS.map(([t,d],i)=><li key={t}><span aria-hidden="true">{i+1}</span><div><b>{t}</b><p>{d}</p></div></li>)}</ol>
      </div>
      <aside className="lm-safe">
        <h3><ShieldCheck size={22} aria-hidden="true"/> Matching, the safe way</h3>
        <ul>{TIPS.map(t=><li key={t}><Check size={16} aria-hidden="true"/>{t}</li>)}</ul>
      </aside>
    </section>

    {adding&&<AddPetDialog onClose={()=>setAdding(false)}/>}
    {hello&&<HelloDialog pet={hello} onClose={()=>setHello(null)}/>}
  </main>;
}
