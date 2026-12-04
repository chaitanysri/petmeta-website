'use client';
import {useEffect,useMemo,useState} from 'react';
import {createPortal} from 'react-dom';
import {Check,ChevronLeft,ChevronRight,X} from 'lucide-react';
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
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WEEK=['Su','Mo','Tu','We','Th','Fr','Sa'];
const DAYS_AHEAD=90;
const pad=(n:number)=>String(n).padStart(2,'0');
const iso=(d:Date)=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fromIso=(s:string)=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const monthIndex=(d:Date)=>d.getFullYear()*12+d.getMonth();
const to12=(t:string)=>{const [h,m]=t.split(':').map(Number);return `${h%12||12}:${pad(m)} ${h<12?'AM':'PM'}`};
const prettyDate=(s:string)=>fromIso(s).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
// Half-hour slots from 09:00 to 18:30, grouped for easier scanning.
const SLOTS=Array.from({length:20},(_,i)=>{const mins=9*60+i*30;return `${pad(Math.floor(mins/60))}:${pad(mins%60)}`});
const GROUPS=[{label:'Morning',test:(h:number)=>h<12},{label:'Afternoon',test:(h:number)=>h>=12&&h<17},{label:'Evening',test:(h:number)=>h>=17}];

/** Booking form that opens on top of the current page, so the visitor never leaves the grooming or vet listing. Nothing is pre-selected. */
export default function BookingDialog({kind,onClose}:{kind:Kind;onClose:()=>void}){
  const services=SERVICES[kind];
  const [pets,setPets]=useState<{name:string;species:string}[]>([]);
  const [pet,setPet]=useState('');
  const [service,setService]=useState<number|null>(null),[provider,setProvider]=useState('');
  const [date,setDate]=useState(''),[slot,setSlot]=useState('');
  const [error,setError]=useState(''),[done,setDone]=useState(false);
  const today=useMemo(()=>{const d=new Date();d.setHours(0,0,0,0);return d},[]);
  const maxDate=useMemo(()=>{const d=new Date(today);d.setDate(d.getDate()+DAYS_AHEAD);return d},[today]);
  const [view,setView]=useState(()=>new Date(today.getFullYear(),today.getMonth(),1));
  const cells=useMemo(()=>{
    const lead=new Date(view.getFullYear(),view.getMonth(),1).getDay();
    const count=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
    return [...Array<null>(lead).fill(null),...Array.from({length:count},(_,i)=>new Date(view.getFullYear(),view.getMonth(),i+1))];
  },[view]);
  const canPrev=monthIndex(view)>monthIndex(today),canNext=monthIndex(view)<monthIndex(maxDate);
  useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('pm-home-pets')||'[]');if(Array.isArray(saved))setPets(saved)}catch{}},[]);
  useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',onKey);const prev=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{window.removeEventListener('keydown',onKey);document.body.style.overflow=prev}},[onClose]);

  const slotPast=(t:string)=>!!date&&new Date(`${date}T${t}`)<=new Date();

  function confirm(){
    const missing=[!pet.trim()&&'pet name',service===null&&'service',!provider&&'provider',!date&&'date',date&&!slot&&'time'].filter(Boolean) as string[];
    if(missing.length||service===null){setError(`Please choose: ${missing.join(', ')}.`);return}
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
      {done&&service!==null?<div className="pm-book-done">
        <div className="pm-book-check"><Check size={40}/></div>
        <h2>Booking saved</h2>
        <p>{pet} · {services[service].name}</p>
        <p>{prettyDate(date)} at {to12(slot)}</p>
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
        <div className="pm-when">
          <div className="pm-cal">
            <div className="pm-cal-head">
              <button type="button" aria-label="Previous month" disabled={!canPrev} onClick={()=>setView(new Date(view.getFullYear(),view.getMonth()-1,1))}><ChevronLeft size={18}/></button>
              <b>{MONTHS[view.getMonth()]} {view.getFullYear()}</b>
              <button type="button" aria-label="Next month" disabled={!canNext} onClick={()=>setView(new Date(view.getFullYear(),view.getMonth()+1,1))}><ChevronRight size={18}/></button>
            </div>
            <div className="pm-cal-grid">
              {WEEK.map(w=><span key={w}>{w}</span>)}
              {cells.map((d,i)=>d?<button key={i} type="button" aria-label={prettyDate(iso(d))} disabled={d<today||d>maxDate} className={`${date===iso(d)?'on':''} ${d.getTime()===today.getTime()?'pm-today':''}`} onClick={()=>{setDate(iso(d));setSlot('')}}>{d.getDate()}</button>:<i key={i}/>)}
            </div>
          </div>
          <div className="pm-times">
            {!date?<p className="pm-book-hint">Pick a date to see available times.</p>:GROUPS.map(g=>{
              const times=SLOTS.filter(t=>g.test(Number(t.slice(0,2))));
              return <div key={g.label}><p className="pm-slot-label">{g.label}</p><div className="pm-slots">{times.map(t=><button key={t} type="button" disabled={slotPast(t)} className={slot===t?'on':''} onClick={()=>setSlot(t)}>{to12(t)}</button>)}</div></div>;
            })}
          </div>
        </div>
        <p className="pm-book-summary"><b>Your booking:</b> {pet.trim()||'pet name?'} · {service!==null?services[service].name:'service?'} · {provider||'provider?'} · {date?`${prettyDate(date)}${slot?` at ${to12(slot)}`:' (choose a time)'}`:'date?'}</p>
        {error&&<p className="pm-book-error" role="alert">{error}</p>}
        <button type="button" className="pm-book-primary" onClick={confirm}>Confirm booking <Check size={18}/></button>
        <small className="pm-book-note">Indicative prices. Confirm services and prices with your provider.</small>
      </>}
    </section>
  </div>,document.body);
}
