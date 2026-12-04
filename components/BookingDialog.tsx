'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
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
const STEPS=['Pet','Service','Provider','Date & time','Review'];
const DAYS_STRIP=30,DAYS_AHEAD=90;
const pad=(n:number)=>String(n).padStart(2,'0');
const iso=(d:Date)=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fromIso=(s:string)=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const to12=(t:string)=>{const [h,m]=t.split(':').map(Number);return `${h%12||12}:${pad(m)} ${h<12?'AM':'PM'}`};
const prettyDate=(s:string)=>fromIso(s).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
// Half-hour slots from 09:00 to 18:30, split into three tabs so the list stays short.
const SLOTS=Array.from({length:20},(_,i)=>{const mins=9*60+i*30;return `${pad(Math.floor(mins/60))}:${pad(mins%60)}`});
const GROUPS=[{label:'Morning',icon:'🌅',test:(h:number)=>h<12},{label:'Afternoon',icon:'☀️',test:(h:number)=>h>=12&&h<17},{label:'Evening',icon:'🌙',test:(h:number)=>h>=17}];

/** Step-by-step booking that opens over the current page. Nothing is pre-selected, and each step asks one thing. */
export default function BookingDialog({kind,onClose}:{kind:Kind;onClose:()=>void}){
  const services=SERVICES[kind],title=kind==='vet'?'Book a vet consultation':'Book a grooming session';
  const [step,setStep]=useState(0);
  const [pets,setPets]=useState<{name:string;species:string}[]>([]);
  const [pet,setPet]=useState('');
  const [service,setService]=useState<number|null>(null),[provider,setProvider]=useState('');
  const [date,setDate]=useState(''),[slot,setSlot]=useState(''),[tab,setTab]=useState(0);
  const [done,setDone]=useState(false),[saveError,setSaveError]=useState('');
  const today=useMemo(()=>{const d=new Date();d.setHours(0,0,0,0);return d},[]);
  const minIso=iso(today),maxIso=useMemo(()=>{const d=new Date(today);d.setDate(d.getDate()+DAYS_AHEAD);return iso(d)},[today]);
  const days=useMemo(()=>Array.from({length:DAYS_STRIP},(_,i)=>{const d=new Date(today);d.setDate(d.getDate()+i);return d}),[today]);
  const strip=useRef<HTMLDivElement>(null),heading=useRef<HTMLHeadingElement>(null);

  useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('pm-home-pets')||'[]');if(Array.isArray(saved))setPets(saved)}catch{}},[]);
  useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',onKey);const prev=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{window.removeEventListener('keydown',onKey);document.body.style.overflow=prev}},[onClose]);
  useEffect(()=>{heading.current?.focus()},[step,done]);
  useEffect(()=>{if(step===3&&date)strip.current?.querySelector<HTMLElement>(`[data-date="${date}"]`)?.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})},[date,step]);

  const slotPast=(t:string,d:string)=>!!d&&new Date(`${d}T${t}`)<=new Date();
  function pickDate(v:string){
    setDate(v);setSlot('');
    const open=GROUPS.findIndex(g=>SLOTS.some(t=>g.test(Number(t.slice(0,2)))&&!slotPast(t,v)));
    setTab(open<0?0:open);
  }
  const canContinue=[!!pet.trim(),service!==null,!!provider,!!date&&!!slot,true][step];
  const hint=['Enter your pet’s name to continue.','Choose a service to continue.','Choose a provider to continue.',!date?'Pick a date to continue.':'Choose a time to continue.',''][step];

  function confirm(){
    if(service===null||!pet.trim()||!provider||!date||!slot)return;
    const draft={id:Date.now(),pet:pet.trim(),service:services[service].name,date,slot,provider,status:'Demo appointment — sample provider'};
    try{
      const existing=JSON.parse(localStorage.getItem('pm-groom-drafts')||'[]');
      localStorage.setItem('pm-groom-drafts',JSON.stringify([draft,...(Array.isArray(existing)?existing:[])]));
      if(!pets.some(p=>p.name===draft.pet))localStorage.setItem('pm-home-pets',JSON.stringify([...pets,{name:draft.pet,species:'Dog'}]));
      setSaveError('');setDone(true);
    }catch{setSaveError('Your booking could not be saved on this device. Please try again.')}
  }

  if(typeof document==='undefined')return null;
  const group=GROUPS[tab];
  return createPortal(<div className="pm-book-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <section className="pm-book" role="dialog" aria-modal="true" aria-label={title}>
      <button className="pm-book-x" aria-label="Close booking" onClick={onClose}><X size={20}/></button>
      {done&&service!==null?<div className="pm-book-done">
        <div className="pm-book-check"><Check size={40}/></div>
        <h2 ref={heading} tabIndex={-1}>Booking saved</h2>
        <p>{pet} · {services[service].name}</p>
        <p>{prettyDate(date)} at {to12(slot)}</p>
        <b>{provider}</b>
        <small>Demo appointment · Nothing has been sent to a real provider yet.</small>
        <button className="pm-book-primary" onClick={onClose}>Done</button>
      </div>:<>
        <header className="pm-book-top">
          <h2>{title}</h2>
          <div className="pm-steps" aria-hidden="true">{STEPS.map((_,i)=><i key={i} className={i<=step?'done':''}/>)}</div>
          <p className="pm-stepname">Step {step+1} of {STEPS.length} · {STEPS[step]}</p>
        </header>
        <div className="pm-book-body">
          {step===0&&<>
            <h3 ref={heading} tabIndex={-1}>Who is it for?</h3>
            <p className="pm-book-help">Choose a saved pet or type a name.</p>
            {pets.length>0&&<div className="pm-chips">{pets.map((p,i)=><button key={i} type="button" className={`pm-opt ${pet===p.name?'on':''}`} onClick={()=>setPet(p.name)}>🐾 {p.name}</button>)}</div>}
            <input className="pm-book-input" aria-label="Pet name" placeholder="Pet’s name" value={pet} onChange={e=>setPet(e.target.value)} maxLength={40}/>
          </>}
          {step===1&&<>
            <h3 ref={heading} tabIndex={-1}>What does {pet.trim()||'your pet'} need?</h3>
            <p className="pm-book-help">Indicative prices. Confirm with your provider.</p>
            <div className="pm-grid2">{services.map((s,i)=><button key={s.name} type="button" className={`pm-opt pm-svc ${service===i?'on':''}`} onClick={()=>setService(i)}><span className="pm-ico">{s.icon}</span><b>{s.name}</b><small>From ₹{s.price} · {s.time}</small></button>)}</div>
          </>}
          {step===2&&<>
            <h3 ref={heading} tabIndex={-1}>Choose a provider</h3>
            <p className="pm-book-help">Sample providers. Real businesses appear here as they are approved.</p>
            <div className="pm-list">{PROVIDERS[kind].map(p=><button key={p} type="button" className={`pm-opt pm-prov ${provider===p?'on':''}`} onClick={()=>setProvider(p)}><span className="pm-avatar">{p[0]}</span><span><b>{p}</b><small>Sample provider</small></span></button>)}</div>
          </>}
          {step===3&&<>
            <h3 ref={heading} tabIndex={-1}>When would you like to come?</h3>
            <p className="pm-book-help">Swipe through the next 30 days, or pick any date within 90 days.</p>
            <div className="pm-strip-wrap">
              <button type="button" className="pm-strip-arrow" aria-label="Earlier dates" onClick={()=>strip.current?.scrollBy({left:-240,behavior:'smooth'})}><ChevronLeft size={18}/></button>
              <div className="pm-strip" ref={strip}>{days.map((d,i)=><button key={i} type="button" data-date={iso(d)} aria-label={prettyDate(iso(d))} className={`pm-opt pm-day ${date===iso(d)?'on':''}`} onClick={()=>pickDate(iso(d))}><small>{i===0?'Today':i===1?'Tomorrow':d.toLocaleDateString('en',{weekday:'short'})}</small><b>{d.getDate()}</b><small>{d.toLocaleDateString('en',{month:'short'})}</small></button>)}</div>
              <button type="button" className="pm-strip-arrow" aria-label="Later dates" onClick={()=>strip.current?.scrollBy({left:240,behavior:'smooth'})}><ChevronRight size={18}/></button>
            </div>
            <label className="pm-other">Or pick another date <input type="date" min={minIso} max={maxIso} value={date} onChange={e=>{const v=e.target.value;if(v>=minIso&&v<=maxIso)pickDate(v)}}/></label>
            {date?<>
              <div className="pm-tabs" role="tablist">{GROUPS.map((g,i)=><button key={g.label} type="button" role="tab" aria-selected={tab===i} className={`pm-tab ${tab===i?'on':''}`} onClick={()=>setTab(i)}>{g.icon} {g.label}</button>)}</div>
              <div className="pm-slots">{SLOTS.filter(t=>group.test(Number(t.slice(0,2)))).map(t=><button key={t} type="button" disabled={slotPast(t,date)} className={`pm-opt ${slot===t?'on':''}`} onClick={()=>setSlot(t)}>{to12(t)}</button>)}</div>
            </>:<p className="pm-book-hint">Pick a date to see available times.</p>}
          </>}
          {step===4&&<>
            <h3 ref={heading} tabIndex={-1}>Review your booking</h3>
            <p className="pm-book-help">Check everything, then confirm.</p>
            {service!==null&&<div className="pm-review">
              {([['Pet',pet.trim(),0],['Service',`${services[service].name} · from ₹${services[service].price}`,1],['Provider',provider,2],['When',`${prettyDate(date)} at ${to12(slot)}`,3]] as [string,string,number][]).map(([k,v,s])=><div key={k} className="pm-review-row"><span><small>{k}</small><b>{v}</b></span><button type="button" className="pm-link" onClick={()=>setStep(s)}>Change</button></div>)}
            </div>}
            {saveError&&<p className="pm-book-error" role="alert">{saveError}</p>}
            <small className="pm-book-note">Demo appointment with a sample provider. Nothing is sent to a real business yet.</small>
          </>}
        </div>
        <footer className="pm-book-foot">
          {step>0&&<button type="button" className="pm-book-ghost" onClick={()=>setStep(step-1)}>Back</button>}
          <span className="pm-foot-hint">{canContinue?'':hint}</span>
          {step<STEPS.length-1?<button type="button" className="pm-book-primary" disabled={!canContinue} onClick={()=>setStep(step+1)}>Continue <ChevronRight size={18}/></button>:<button type="button" className="pm-book-primary" onClick={confirm}>Confirm booking <Check size={18}/></button>}
        </footer>
      </>}
    </section>
  </div>,document.body);
}
