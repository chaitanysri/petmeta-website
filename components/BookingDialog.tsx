'use client';
import {useEffect,useMemo,useState} from 'react';
import {createPortal} from 'react-dom';
import {Check,X} from 'lucide-react';
import './booking-dialog.css';

type Kind='grooming'|'vet';
const SERVICES:Record<Kind,{name:string;price:number;time:string;icon:string}[]>={
  grooming:[{name:'Bath & Brush',price:499,time:'45 min',icon:'🛁'},{name:'Haircut',price:699,time:'60 min',icon:'✂️'},{name:'Nail Trim',price:199,time:'20 min',icon:'🐾'},{name:'Full Groom',price:999,time:'90 min',icon:'✨'}],
  vet:[{name:'General consultation',price:499,time:'30 min',icon:'🩺'},{name:'Vaccination advice',price:399,time:'20 min',icon:'💉'},{name:'Nutrition consult',price:499,time:'30 min',icon:'🥣'},{name:'Follow-up visit',price:299,time:'20 min',icon:'🐾'}],
};
const PROVIDERS:Record<Kind,string[]>={
  grooming:['Gentle Paws Grooming','Fresh Fur Studio','Bath & Brush Salon'],
  vet:['Companion Care Clinic','Happy Paws Veterinary','Pet Wellness Centre'],
};
const TIMES=['09:00','11:00','13:00','15:00','17:00'];

/** Booking form that opens on top of the current page, so the visitor never leaves the grooming or vet listing. */
export default function BookingDialog({kind,onClose}:{kind:Kind;onClose:()=>void}){
  const services=SERVICES[kind];
  const [pets,setPets]=useState<{name:string;species:string}[]>([]);
  const [pet,setPet]=useState(''),[service,setService]=useState(0),[provider,setProvider]=useState(PROVIDERS[kind][0]);
  const [date,setDate]=useState(''),[slot,setSlot]=useState(''),[error,setError]=useState(''),[done,setDone]=useState(false);
  const dates=useMemo(()=>Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return {id:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,day:d.toLocaleDateString('en',{weekday:'short'}),n:d.getDate()}}),[]);
  useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('pm-home-pets')||'[]');if(Array.isArray(saved)){setPets(saved);if(saved[0]?.name)setPet(saved[0].name)}}catch{}},[]);
  useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',onKey);const prev=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{window.removeEventListener('keydown',onKey);document.body.style.overflow=prev}},[onClose]);

  function confirm(){
    if(!pet.trim()||!date||!slot){setError('Enter your pet’s name and choose a date and time.');return}
    const draft={id:Date.now(),pet:pet.trim(),service:services[service].name,date,slot,provider,status:'Demo appointment — sample provider'};
    try{
      const existing=JSON.parse(localStorage.getItem('pm-groom-drafts')||'[]');
      localStorage.setItem('pm-groom-drafts',JSON.stringify([draft,...(Array.isArray(existing)?existing:[])]));
      if(!pets.some(p=>p.name===draft.pet))localStorage.setItem('pm-home-pets',JSON.stringify([...pets,{name:draft.pet,species:'Dog'}]));
      setError('');setDone(true);
    }catch{setError('Your booking could not be saved on this device. Please try again.')}
  }

  if(typeof document==='undefined')return null;
  return createPortal(<div className="pm-book-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <section className="pm-book" role="dialog" aria-modal="true" aria-label={kind==='vet'?'Book a vet consultation':'Book a grooming session'}>
      <button className="pm-book-x" aria-label="Close booking" onClick={onClose}><X size={20}/></button>
      {done?<div className="pm-book-done">
        <div className="pm-book-check"><Check size={40}/></div>
        <h2>Booking saved</h2>
        <p>{pet} · {services[service].name}</p>
        <p>{date} at {slot}</p>
        <b>{provider}</b>
        <small>Demo appointment · Nothing has been sent to a real provider yet.</small>
        <button className="pm-book-primary" onClick={onClose}>Done</button>
      </div>:<>
        <h2>{kind==='vet'?'Book a vet consultation':'Book a grooming session'}</h2>
        <p className="pm-book-sub">Choose your pet, service, provider and time.</p>
        <h3><i>1</i> Who needs care?</h3>
        {pets.length>0&&<div className="pm-book-row">{pets.map((p,i)=><button key={i} type="button" className={pet===p.name?'on':''} onClick={()=>setPet(p.name)}>{p.name}</button>)}</div>}
        <input className="pm-book-input" aria-label="Pet name" placeholder="Pet name" value={pet} onChange={e=>setPet(e.target.value)} maxLength={40}/>
        <h3><i>2</i> Choose a service</h3>
        <div className="pm-book-grid">{services.map((s,i)=><button key={s.name} type="button" className={service===i?'on':''} onClick={()=>setService(i)}><span>{s.icon}</span><b>{s.name}</b><small>From ₹{s.price} · {s.time}</small></button>)}</div>
        <h3><i>3</i> Choose a provider</h3>
        <div className="pm-book-row">{PROVIDERS[kind].map(p=><button key={p} type="button" className={provider===p?'on':''} onClick={()=>setProvider(p)}>{p}</button>)}</div>
        <small className="pm-book-note">Sample providers. Real businesses appear here as they are approved.</small>
        <h3><i>4</i> Pick a date and time</h3>
        <div className="pm-book-row">{dates.map(d=><button key={d.id} type="button" className={date===d.id?'on':''} onClick={()=>{setDate(d.id);setSlot('')}}><small>{d.day}</small><b>{d.n}</b></button>)}</div>
        {!date&&<p className="pm-book-hint">Pick a date first, then choose a time.</p>}
        <div className="pm-book-row">{TIMES.map(t=><button key={t} type="button" disabled={!date||new Date(`${date}T${t}`)<=new Date()} className={slot===t?'on':''} onClick={()=>setSlot(t)}>{t}</button>)}</div>
        <p className="pm-book-summary"><b>Your booking:</b> {pet.trim()||'No pet name yet'} · {services[service].name} · {provider} · {date?`${date}${slot?` at ${slot}`:' (choose a time)'}`:'choose a date'}</p>
        {error&&<p className="pm-book-error" role="alert">{error}</p>}
        <button type="button" className="pm-book-primary" onClick={confirm}>Confirm booking <Check size={18}/></button>
        <small className="pm-book-note">Indicative prices. Confirm services and prices with your provider.</small>
      </>}
    </section>
  </div>,document.body);
}
