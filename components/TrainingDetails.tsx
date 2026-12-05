'use client';

import {useEffect,useRef,useState,type FormEvent} from 'react';
import Link from 'next/link';
import {onAuthStateChanged,type User} from 'firebase/auth';
import {ArrowLeft,ArrowRight,CalendarDays,Check,CheckCircle2,Clock3,GraduationCap,House,Info,MapPin,MonitorPlay,PawPrint,ShoppingBag,Trash2,X} from 'lucide-react';
import {auth} from '@/lib/firebase';
import {addTrainingToCart,readTrainingRequests,trainingModes,trainingProducts,type TrainingMode,type TrainingProgram,type TrainingRequest} from '@/lib/training';
import {ACTIVE_STATUSES,acceptNewTime,cancelBooking,startMs,statusLabel,submitBooking,trainerProfile,watchMyBookings,type TrainingBooking} from '@/lib/training-requests';

const money=(value:number)=>`₹${value.toLocaleString('en-IN')}`;
const dateLabel=(value:string)=>new Date(`${value}T12:00`).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
export const trainingRequestKey=()=>`pm-training-requests-${auth.currentUser?.uid||'guest'}`;
const introductions:Record<string,string>={Dog:'Build everyday confidence through patient, reward-based practice. Work on small, achievable steps together, at your dog’s own pace.',Cat:'Make new routines feel familiar through choice, play and gentle rewards. Every session respects your cat’s comfort and independence.',Rabbit:'Create calm, predictable routines with short sessions and gentle encouragement. Your rabbit always has space to explore and step away.',Tortoise:'Explore habitat routines and gentle enrichment suited to your tortoise. This is care guidance, with no forced handling or performance tricks.',Fish:'Learn consistent aquarium care and species-appropriate enrichment. This program focuses on your fish’s environment and wellbeing.',Bird:'Build trust with short, voluntary sessions and positive reinforcement. Progress follows your bird’s comfort, curiosity and confidence.'};

export default function TrainingDetails({program:p,onBack,onViewCart}:{program:TrainingProgram;onBack:()=>void;onViewCart:()=>void}) {
  const [mode,setMode]=useState<TrainingMode>('Home training');
  const [booking,setBooking]=useState(false);
  const [added,setAdded]=useState(0);
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const [saved,setSaved]=useState<{id:string;pet:string;date:string;time:string;mode:string}|null>(null);
  const [user,setUser]=useState<User|null>(auth.currentUser);
  const [sending,setSending]=useState(false);
  useEffect(()=>onAuthStateChanged(auth,setUser),[]);
  const form=useRef<HTMLElement>(null);
  useEffect(()=>{try{const cart=JSON.parse(localStorage.getItem('pm-store-cart')||'{}');setAdded(Number.isInteger(cart[p.id])&&cart[p.id]>0?cart[p.id]:0);}catch{}},[p.id]);
  const today=new Date();
  const minimum=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const [date,setDate]=useState('');
  useEffect(()=>{if(booking) {form.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});form.current?.querySelector<HTMLInputElement>('input')?.focus({preventScroll:true});}},[booking]);
  function add(){try{setAdded(addTrainingToCart(localStorage,p.id));window.dispatchEvent(new Event('pm-store-change'));setNotice(`${p.name} added to your cart.`);setError('');}catch{setError('Could not save your cart. Check browser storage and try again.');}}
  async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();if(sending)return;const data=new FormData(event.currentTarget);const input={pet:String(data.get('pet')||''),email:String(data.get('email')||'').trim(),date:String(data.get('date')||''),time:String(data.get('time')||''),mode,notes:String(data.get('notes')||'')};setSending(true);try{const id=await submitBooking(p,input);setSaved({id,pet:input.pet.trim(),date:input.date,time:input.time,mode});setError('');window.dispatchEvent(new Event('pm-training-change'));}catch(reason){setError(reason instanceof Error?reason.message:'Could not send your request. Please try again.');}finally{setSending(false);}}
  const milestones=['Get comfortable','Practise together','Build a routine','Keep progressing'];
  return <div className="training-detail">
    <nav className="training-breadcrumb" aria-label="Training navigation"><button type="button" className="training-back" onClick={onBack}><ArrowLeft size={17}/> All programs</button><span>Pet Training / {p.species}</span></nav>
    <div className="training-product-layout">
      <div className="training-editorial"><div className="training-main-image"><img src={p.image} alt={`${p.species} — ${p.name}`} width="800" height="800"/><span><GraduationCap size={16}/> THE PETMETA TRAINING COLLECTION</span></div><div className="training-image-caption"><PawPrint size={21}/><p>Small steps together.<br/><strong>A stronger bond, every day.</strong></p><span>{p.species} care<br/>& enrichment</span></div></div>
      <div className="training-product-copy"><span className="training-kicker">A LITTLE PATIENCE. A LOT OF POSSIBILITY.</span><h2>{p.name}</h2><p className="training-intro">{introductions[p.species]}</p>
        <div className="training-facts"><span><CalendarDays size={19}/><b>{p.weeks} weeks</b><small>Program outline</small></span><span><PawPrint size={19}/><b>For your {p.species.toLowerCase()}</b><small>Adapted to their pace</small></span><span><GraduationCap size={19}/><b>Positive approach</b><small>Gentle, gradual practice</small></span></div>
        <div className="training-price"><div><small>Program price</small><strong>{money(p.price)}</strong></div><span>One program<br/>{p.weeks}-week outline</span></div>
        <fieldset className="training-mode"><legend>How would you like to learn?</legend><div>{trainingModes.map((value,index)=>{const Icon=[House,MapPin,MonitorPlay][index];return <button type="button" key={value} aria-pressed={mode===value} onClick={()=>setMode(value)}><Icon size={22}/><span>{value}</span>{mode===value&&<Check size={14}/>}</button>;})}</div><small>Choose your preferred way to learn. A trainer will confirm the details.</small></fieldset>
        <div className="training-purchase"><button className="training-cart-button" onClick={add}>{added?<Check size={19}/>:<ShoppingBag size={19}/>} {added?`Add another (${added} in cart)`:'Add to cart'}</button><button className="training-book-button" onClick={()=>{setBooking(true);setSaved(null);setError('');if(booking)form.current?.scrollIntoView({behavior:'smooth'});}}>Book a session <ArrowRight size={19}/></button></div>
        {added>0&&<button className="training-view-cart" onClick={onViewCart}>View cart <ArrowRight size={15}/></button>}
        <p className="training-status" role="status">{notice}</p>{error&&!booking&&<p className="training-error" role="alert">{error}</p>}
        <p className="training-preview-note">No payment is needed now. Your request goes to our trainers, who accept it or suggest another time.</p>
      </div>
    </div>
    <div className="training-information"><section><span className="training-kicker">GOOD HABITS START SMALL</span><h3>Your path, week by week.</h3><div className="training-milestones">{Array.from({length:p.weeks},(_,index)=><article key={index}><span>0{index+1}</span><small>WEEK {index+1}</small><h4>{milestones[index]}</h4><p>{['Understand your pet’s needs and create a calm starting point.','Introduce short, comfortable activities with positive rewards.','Repeat familiar activities and adjust to your pet’s response.','Review progress and plan gentle practice at home.'][index]}</p></article>)}</div></section><section className="training-included"><div><span className="training-kicker">THOUGHTFUL SUPPORT</span><h3>What the program covers.</h3></div><ul>{['A routine tailored to your pet’s comfort','Step-by-step practice guidance','Positive, reward-based methods','A home practice and follow-up plan'].map(text=><li key={text}><CheckCircle2 size={19}/>{text}</li>)}</ul></section></div>
    {booking&&<section className="training-booking" ref={form} aria-labelledby="training-booking-title"><div className="training-booking-intro"><span className="training-kicker">MAKE TIME FOR A LITTLE PROGRESS</span><h3 id="training-booking-title">{saved?'Your request is sent.':'Let’s plan your first session.'}</h3><p>Choose a time that works for you and tell us a little about your pet.</p><div><CalendarDays size={22}/><span>{p.name}<b>{money(p.price)} · {mode}</b></span></div><p className="training-preview-note">Your request is sent to our trainers. No payment is needed to submit it.</p></div>
      {saved?<div className="training-booking-success" role="status"><CheckCircle2 size={35}/><h4>Ready for the next step</h4><p>{saved.pet} · {dateLabel(saved.date)} at {saved.time}</p><p>{saved.mode}</p><strong>Awaiting trainer response</strong><small>Request #{saved.id.slice(0,8).toUpperCase()} · Sent to our trainers. No payment taken. Track it in My training requests.</small><button onClick={onBack}>Back to training programs <ArrowRight size={16}/></button></div>:!user?<div className="training-booking-success" role="status"><CheckCircle2 size={35}/><h4>Sign in to book</h4><p>We send your request to a trainer and show their reply in My training requests, so we need to know it’s you.</p><Link className="training-cta" href="/login">Sign in or create an account <ArrowRight size={16}/></Link></div>:<form className="training-booking-form" onSubmit={submit}><label>Pet’s name<input name="pet" required maxLength={60} placeholder="e.g. Buddy" autoComplete="off"/></label><label>Contact email<input name="email" type="email" required maxLength={160} defaultValue={auth.currentUser?.email||''} placeholder="you@example.com" autoComplete="email"/></label><label>Preferred date<input name="date" type="date" min={minimum} required onChange={event=>setDate(event.target.value)}/></label><label>Preferred time<select name="time" required defaultValue=""><option value="" disabled>Select a time</option>{['09:00','11:00','14:00','16:00','18:00'].map(time=><option key={time} disabled={!!date&&new Date(`${date}T${time}`)<=new Date()}>{time}</option>)}</select></label><label className="training-form-wide">Anything we should know? <small>Optional</small><textarea name="notes" maxLength={600} rows={3} placeholder="Your pet’s age, goals or preferred location…"/></label><p className="training-form-wide training-time-note"><Clock3 size={15}/> Times are shown in your device’s local time.</p>{error&&<p className="training-form-wide training-error" role="alert">{error}</p>}<button className="training-form-wide training-book-button" type="submit" disabled={sending}>{sending?'Sending…':'Send booking request'} <ArrowRight size={18}/></button></form>}
    </section>}
  </div>;
}

const modeIcon:Record<string,typeof House>={'Home training':House,'Training centre':MapPin,'Online guidance':MonitorPlay};
const startOf=(item:TrainingRequest)=>new Date(`${item.date}T${item.time}`).getTime();

export function TrainingRequests({onBack,onProgram}:{onBack:()=>void;onProgram:(id:string)=>void}) {
  const [user,setUser]=useState<User|null>(auth.currentUser);
  const [ready,setReady]=useState(false);
  const [requests,setRequests]=useState<TrainingBooking[]>([]);
  const [drafts,setDrafts]=useState<TrainingRequest[]>([]);
  const [error,setError]=useState('');
  const [confirming,setConfirming]=useState('');
  const [isTrainer,setIsTrainer]=useState(false);
  useEffect(()=>{setIsTrainer(false);if(!user)return;let live=true;void trainerProfile(user.uid).then(p=>{if(live)setIsTrainer(!!p);});return()=>{live=false;};},[user]);
  const [busy,setBusy]=useState('');
  useEffect(()=>onAuthStateChanged(auth,next=>{setUser(next);setReady(true);}),[]);
  useEffect(()=>{if(!user){setRequests([]);return;}return watchMyBookings(user.uid,items=>{setRequests(items);setError('');},e=>setError(e.message));},[user]);
  useEffect(()=>{try{setDrafts(readTrainingRequests(localStorage,trainingRequestKey()).filter(item=>startMs(item)>Date.now()));}catch{setDrafts([]);}},[user]);
  async function run(id:string,task:()=>Promise<void>){setBusy(id);try{await task();setError('');setConfirming('');}catch(e){setError(e instanceof Error?e.message:'Could not update this request.');}finally{setBusy('');}}
  async function sendDrafts(){
    setBusy('drafts');let failed=0;
    for(const draft of drafts){const program=trainingProducts.find(item=>item.id===draft.programId);if(!program){failed++;continue;}try{await submitBooking(program,{pet:draft.pet,email:draft.email,date:draft.date,time:draft.time,mode:draft.mode,notes:draft.notes});}catch{failed++;}}
    try{localStorage.removeItem(trainingRequestKey());}catch{}
    setDrafts([]);setBusy('');setError(failed?`${failed} older draft${failed>1?'s':''} could not be sent. Please book again.`:'');
  }
  const now=Date.now();
  const sorted=[...requests].sort((a,b)=>startMs(a)-startMs(b));
  const current=sorted.filter(item=>ACTIVE_STATUSES.includes(item.status)&&(startMs(item)>now||item.status==='Rescheduled'));
  const earlier=sorted.filter(item=>!current.includes(item)).reverse();
  const card=(item:TrainingBooking,isPast:boolean)=>{
    const Icon=modeIcon[item.mode]||House;
    const image=trainingProducts.find(program=>program.id===item.programId)?.image;
    const label=item.status!=='Cancelled'&&item.status!=='Declined'&&item.status!=='Completed'&&isPast?'Date passed':statusLabel[item.status];
    const working=busy===item.id;
    return <li key={item.id}><article className={`training-req-card${isPast?' is-past':''}`}>
      <div className="training-req-photo">{image&&<img src={image} alt="" width="132" height="132" loading="lazy"/>}</div>
      <div className="training-req-main">
        <div className="training-req-top"><span className="training-req-tag">{item.species} · {item.pet}</span><span className={`training-req-status is-${item.status.toLowerCase()}${isPast?' is-past':''}`}><i/>{label}</span></div>
        <h3>{item.programName}</h3>
        <ul className="training-req-meta"><li><CalendarDays size={16}/>{dateLabel(item.date)}</li><li><Clock3 size={16}/>{item.time}</li><li><Icon size={16}/>{item.mode}</li></ul>
        {item.status==='Rescheduled'&&item.proposedDate&&<p className="training-req-reply"><b>{item.trainerName||'Your trainer'} suggests {dateLabel(item.proposedDate)} at {item.proposedTime}.</b>{item.trainerNote&&<> “{item.trainerNote}”</>}</p>}
        {item.status==='Accepted'&&<p className="training-req-reply"><b>{item.trainerName||'Your trainer'} accepted this session.</b>{item.trainerNote&&<> “{item.trainerNote}”</>} Payment details will follow.</p>}
        {item.status==='Declined'&&<p className="training-req-reply"><b>{item.trainerName||'The trainer'} couldn’t take this session.</b>{item.trainerNote&&<> “{item.trainerNote}”</>} You can book another time.</p>}
        <div className="training-req-foot"><b>{money(item.price)}</b><small>No payment taken · Request #{item.id.slice(0,8).toUpperCase()}</small></div>
      </div>
      <div className="training-req-actions">
        {item.status==='Rescheduled'&&<button type="button" className="is-primary" disabled={working} onClick={()=>run(item.id,()=>acceptNewTime(item))}><Check size={16}/> Accept new time</button>}
        {(item.status==='Declined'||isPast)&&<button type="button" className="is-primary" onClick={()=>onProgram(item.programId)}>Book again <ArrowRight size={16}/></button>}
        {!isPast&&item.status!=='Declined'&&item.status!=='Rescheduled'&&<button type="button" className="is-primary" onClick={()=>onProgram(item.programId)}>View program <ArrowRight size={16}/></button>}
        {ACTIVE_STATUSES.includes(item.status)&&(confirming===item.id?<button type="button" className="is-danger" disabled={working} onClick={()=>run(item.id,()=>cancelBooking(item.id))}><X size={15}/> Confirm cancel</button>:<button type="button" className="is-ghost" onClick={()=>setConfirming(item.id)}><Trash2 size={15}/> {item.status==='Rescheduled'?'Decline & cancel':'Cancel request'}</button>)}
      </div>
    </article></li>;
  };
  return <section className="training-requests" aria-labelledby="training-requests-title">
    <nav className="training-crumbs" aria-label="Breadcrumb"><button type="button" onClick={onBack}>Pet Training</button><span>›</span><b aria-current="page">My training requests</b></nav>
    <header className="training-req-head"><div><span className="training-kicker">YOUR NEXT LITTLE STEP</span><h2 id="training-requests-title">My training requests</h2><p>Trainer replies appear here, with the soonest session first.</p></div><div className="training-req-stats" aria-label={`${requests.length} requests`}><b>{requests.length}</b><span>Requests</span></div></header>
    {isTrainer&&<p className="training-req-note"><Info size={17}/> You’re a trainer. <Link className="training-pill-btn" href="/trainer">Open trainer dashboard</Link></p>}
    <p className="training-req-note"><Info size={17}/> Trainers review each request and accept it or suggest another time. No payment is taken at this stage.</p>
    {error&&<p className="training-error" role="alert">{error}</p>}
    {ready&&!user&&<div className="training-empty"><CalendarDays size={42}/><h3>Sign in to see your requests.</h3><p>Your requests and trainer replies are linked to your account.</p><Link className="training-cta" href="/login">Sign in <ArrowRight size={17}/></Link></div>}
    {user&&drafts.length>0&&<p className="training-req-note"><Info size={17}/> You have {drafts.length} older draft{drafts.length>1?'s':''} saved only on this device. <button type="button" className="training-pill-btn" disabled={busy==='drafts'} onClick={sendDrafts}>{busy==='drafts'?'Sending…':'Send to trainers'}</button></p>}
    {user&&!requests.length&&!error&&<div className="training-empty"><CalendarDays size={42}/><h3>Make room for a new routine.</h3><p>Your training requests will appear here.</p><button type="button" className="training-cta" onClick={onBack}>Explore programs <ArrowRight size={17}/></button></div>}
    {current.length>0&&<><h3 className="training-req-group">Upcoming <small>{current.length}</small></h3><ul className="training-req-list">{current.map(item=>card(item,false))}</ul></>}
    {earlier.length>0&&<><h3 className="training-req-group">Earlier <small>{earlier.length}</small></h3><ul className="training-req-list">{earlier.map(item=>card(item,true))}</ul></>}
    {requests.length>0&&<p style={{marginTop:22}}><button type="button" className="training-pill-btn" onClick={onBack}><ArrowLeft size={16}/> Back to all programs</button></p>}
  </section>;
}
