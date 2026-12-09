'use client';

import {useEffect,useRef,useState,type FormEvent} from 'react';
import {ArrowLeft,ArrowRight,CalendarDays,Check,CheckCircle2,Clock3,BadgeCheck,GraduationCap,House,Info,MapPin,MonitorPlay,PawPrint,ShoppingBag,Trash2,UserRound} from 'lucide-react';
import {auth} from '@/lib/firebase';
import {addTrainingToCart,buildTrainingRequest,readTrainingRequests,saveTrainingRequest,trainingModes,trainingProducts,type TrainingMode,type TrainingProgram,type TrainingRequest} from '@/lib/training';
import {onAuthStateChanged} from 'firebase/auth';
import {cancelRequest,dateText as remoteDate,firestoreMessage,sendRequest,startsAt,watchCustomerRequests,type RemoteRequest,type RequestStatus} from '@/lib/trainer';

const money=(value:number)=>`₹${value.toLocaleString('en-IN')}`;
const dateLabel=(value:string)=>new Date(`${value}T12:00`).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
export const trainingRequestKey=()=>`pm-training-requests-${auth.currentUser?.uid||'guest'}`;
const introductions:Record<string,string>={Dog:'Build everyday confidence through patient, reward-based practice. Work on small, achievable steps together, at your dog’s own pace.',Cat:'Make new routines feel familiar through choice, play and gentle rewards. Every session respects your cat’s comfort and independence.',Rabbit:'Create calm, predictable routines with short sessions and gentle encouragement. Your rabbit always has space to explore and step away.',Tortoise:'Explore habitat routines and gentle enrichment suited to your tortoise. This is care guidance, with no forced handling or performance tricks.',Fish:'Learn consistent aquarium care and species-appropriate enrichment. This program focuses on your fish’s environment and wellbeing.',Bird:'Build trust with short, voluntary sessions and positive reinforcement. Progress follows your bird’s comfort, curiosity and confidence.'};

export default function TrainingDetails({program:p,onBack,onViewCart,onRequests}:{program:TrainingProgram;onBack:()=>void;onViewCart:()=>void;onRequests?:()=>void}) {
  const [mode,setMode]=useState<TrainingMode>('Home training');
  const [booking,setBooking]=useState(false);
  const [added,setAdded]=useState(0);
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const [saved,setSaved]=useState<TrainingRequest|null>(null);
  const [sending,setSending]=useState(false);
  const form=useRef<HTMLElement>(null);
  useEffect(()=>{try{const cart=JSON.parse(localStorage.getItem('pm-store-cart')||'{}');setAdded(Number.isInteger(cart[p.id])&&cart[p.id]>0?cart[p.id]:0);}catch{}},[p.id]);
  const today=new Date();
  const minimum=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const [date,setDate]=useState('');
  useEffect(()=>{if(booking) {form.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});form.current?.querySelector<HTMLInputElement>('input')?.focus({preventScroll:true});}},[booking]);
  function add(){try{setAdded(addTrainingToCart(localStorage,p.id));window.dispatchEvent(new Event('pm-store-change'));setNotice(`${p.name} added to your cart.`);setError('');}catch{setError('Could not save your cart. Check browser storage and try again.');}}
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(sending)return;
    const data=new FormData(event.currentTarget);
    const input={pet:String(data.get('pet')||''),email:String(data.get('email')||'').trim(),date:String(data.get('date')||''),time:String(data.get('time')||''),mode,notes:String(data.get('notes')||'')};
    setSending(true);setError('');
    try{
      const user=auth.currentUser;
      let request:TrainingRequest;
      if(user){
        request=buildTrainingRequest(p,input);
        await sendRequest({id:request.id,customerUid:user.uid,email:request.email,pet:request.pet,species:request.species,programId:request.programId,programName:request.programName,price:request.price,date:request.date,time:request.time,mode:request.mode,notes:request.notes,status:'pending',trainerUid:'',trainerName:'',trainerPhone:'',createdAt:request.createdAt,updatedAt:request.createdAt});
      }else request=saveTrainingRequest(localStorage,trainingRequestKey(),p,input);
      setSaved(request);window.dispatchEvent(new Event('pm-training-change'));
    }catch(reason){setError((reason as {code?:string})?.code?firestoreMessage(reason):reason instanceof Error?reason.message:'Could not save your request. Please try again.');}
    setSending(false);
  }
  const milestones=['Get comfortable','Practise together','Build a routine','Keep progressing'];
  return <div className="training-detail">
    <nav className="training-breadcrumb" aria-label="Training navigation"><button type="button" className="training-back" onClick={onBack}><ArrowLeft size={17}/> All programs</button><span>Pet Training / {p.species}</span></nav>
    <div className="training-product-layout">
      <div className="training-editorial"><div className="training-main-image"><img src={p.image} alt={`${p.species} — ${p.name}`} width="800" height="800"/><span><GraduationCap size={16}/> THE PETMETA TRAINING COLLECTION</span></div><div className="training-image-caption"><PawPrint size={21}/><p>Small steps together.<br/><strong>A stronger bond, every day.</strong></p><span>{p.species} care<br/>& enrichment</span></div></div>
      <div className="training-product-copy"><span className="training-kicker">A LITTLE PATIENCE. A LOT OF POSSIBILITY.</span><h2>{p.name}</h2><p className="training-intro">{introductions[p.species]}</p>
        <div className="training-facts"><span><CalendarDays size={19}/><b>{p.weeks} weeks</b><small>Program outline</small></span><span><PawPrint size={19}/><b>For your {p.species.toLowerCase()}</b><small>Adapted to their pace</small></span><span><GraduationCap size={19}/><b>Positive approach</b><small>Gentle, gradual practice</small></span></div>
        <div className="training-price"><div><small>Program price</small><strong>{money(p.price)}</strong></div><span>One program<br/>{p.weeks}-week outline</span></div>
        <fieldset className="training-mode"><legend>How would you like to learn?</legend><div>{trainingModes.map((value,index)=>{const Icon=[House,MapPin,MonitorPlay][index];return <button type="button" key={value} aria-pressed={mode===value} onClick={()=>setMode(value)}><Icon size={22}/><span>{value}</span>{mode===value&&<Check size={14}/>}</button>;})}</div><small>Choose the way you’d like to learn.</small></fieldset>
        <div className="training-purchase"><button className="training-cart-button" onClick={add}>{added?<Check size={19}/>:<ShoppingBag size={19}/>} {added?`Add another (${added} in cart)`:'Add to cart'}</button><button className="training-book-button" onClick={()=>{setBooking(true);setSaved(null);setError('');if(booking)form.current?.scrollIntoView({behavior:'smooth'});}}>Book a session <ArrowRight size={19}/></button></div>
        {added>0&&<button className="training-view-cart" onClick={onViewCart}>View cart <ArrowRight size={15}/></button>}
        <p className="training-status" role="status">{notice}</p>{error&&!booking&&<p className="training-error" role="alert">{error}</p>}
        <p className="training-preview-note">Tap “Book a session” to save your request. You can see it any time in My training requests.</p>
      </div>
    </div>
    <div className="training-information"><section><span className="training-kicker">GOOD HABITS START SMALL</span><h3>Your path, week by week.</h3><div className="training-milestones">{Array.from({length:p.weeks},(_,index)=><article key={index}><span>0{index+1}</span><small>WEEK {index+1}</small><h4>{milestones[index]}</h4><p>{['Understand your pet’s needs and create a calm starting point.','Introduce short, comfortable activities with positive rewards.','Repeat familiar activities and adjust to your pet’s response.','Review progress and plan gentle practice at home.'][index]}</p></article>)}</div></section><section className="training-included"><div><span className="training-kicker">THOUGHTFUL SUPPORT</span><h3>What the program covers.</h3></div><ul>{['A routine tailored to your pet’s comfort','Step-by-step practice guidance','Positive, reward-based methods','A home practice and follow-up plan'].map(text=><li key={text}><CheckCircle2 size={19}/>{text}</li>)}</ul></section></div>
    {booking&&<section className="training-booking" ref={form} aria-labelledby="training-booking-title"><div className="training-booking-intro"><span className="training-kicker">MAKE TIME FOR A LITTLE PROGRESS</span><h3 id="training-booking-title">{saved?'Your request is saved.':'Let’s plan your first session.'}</h3><p>{saved?'Here’s a summary of your request.':'Choose a time that works for you and tell us a little about your pet.'}</p><div><CalendarDays size={22}/><span>{p.name}<b>{money(p.price)} · {mode}</b></span></div><p className="training-preview-note">Your request will be listed in My training requests.</p></div>
      {saved?<div className="training-booking-success" role="status"><CheckCircle2 size={35}/><h4>Booking request saved</h4><p>{saved.pet} · {dateLabel(saved.date)} at {saved.time}</p><p>{saved.mode}</p><strong>Waiting for a trainer</strong><small>Request #{saved.id.slice(0,8).toUpperCase()} · You can find it in My training requests.</small><div className="training-success-actions">{onRequests&&<button type="button" onClick={onRequests}>View my training requests <ArrowRight size={16}/></button>}<button type="button" className="is-secondary" onClick={onBack}>Back to training programs</button></div></div>:<form className="training-booking-form" onSubmit={submit}><label>Pet’s name<input name="pet" required maxLength={60} placeholder="e.g. Buddy" autoComplete="off"/></label><label>Contact email<input name="email" type="email" required maxLength={160} defaultValue={auth.currentUser?.email||''} placeholder="you@example.com" autoComplete="email"/></label><label>Preferred date<input name="date" type="date" min={minimum} required onChange={event=>setDate(event.target.value)}/></label><label>Preferred time<select name="time" required defaultValue=""><option value="" disabled>Select a time</option>{['09:00','11:00','14:00','16:00','18:00'].map(time=><option key={time} disabled={!!date&&new Date(`${date}T${time}`)<=new Date()}>{time}</option>)}</select></label><label className="training-form-wide">Anything we should know? <small>Optional</small><textarea name="notes" maxLength={600} rows={3} placeholder="Your pet’s age, goals or preferred location…"/></label>{!!date&&(date<minimum||['09:00','11:00','14:00','16:00','18:00'].every(t=>new Date(date+'T'+t)<=new Date()))&&<p className="training-form-wide training-error" role="alert">{date<minimum?'That date has already passed. Pick today or a later date.':'No time slots are left today. Pick a later date.'}</p>}<p className="training-form-wide training-time-note"><Clock3 size={15}/> Times are shown in your device’s local time.</p>{error&&<p className="training-form-wide training-error" role="alert">{error}</p>}<button className="training-form-wide training-book-button" type="submit" disabled={sending}>{sending?'Sending…':'Save booking request'} {!sending&&<ArrowRight size={18}/>}</button></form>}
    </section>}
  </div>;
}

const modeIcon:Record<string,typeof House>={'Home training':House,'Training centre':MapPin,'Online guidance':MonitorPlay};
type Row={id:string;programId:string;programName:string;species:string;pet:string;date:string;time:string;mode:string;price:number;status:RequestStatus;trainerName:string;trainerPhone:string;remote:boolean};
const fromRemote=(r:RemoteRequest):Row=>({id:r.id,programId:r.programId,programName:r.programName,species:r.species,pet:r.pet,date:r.date,time:r.time,mode:r.mode,price:r.price,status:r.status,trainerName:r.trainerName,trainerPhone:r.trainerPhone,remote:true});
const fromLocal=(r:TrainingRequest):Row=>({id:r.id,programId:r.programId,programName:r.programName,species:r.species,pet:r.pet,date:r.date,time:r.time,mode:r.mode,price:r.price,status:'pending',trainerName:'',trainerPhone:'',remote:false});

export function TrainingRequests({onBack,onProgram}:{onBack:()=>void;onProgram:(id:string)=>void}) {
  const [uid,setUid]=useState<string|null|undefined>(undefined);
  const [remote,setRemote]=useState<RemoteRequest[]|null>(null);
  const [local,setLocal]=useState<TrainingRequest[]>([]);
  const [error,setError]=useState('');
  const [confirming,setConfirming]=useState('');
  const migrated=useRef('');
  useEffect(()=>onAuthStateChanged(auth,u=>setUid(u?u.uid:null)),[]);
  useEffect(()=>{if(uid===undefined)return;try{setLocal(readTrainingRequests(localStorage,trainingRequestKey()));}catch{setError('Some saved requests could not load. Check browser storage and try again.');}},[uid]);
  useEffect(()=>{if(!uid)return;return watchCustomerRequests(uid,setRemote,reason=>{setError(firestoreMessage(reason));setRemote([]);});},[uid]);
  // Requests saved on this device before online booking existed are sent to trainers once.
  useEffect(()=>{
    if(!uid||remote===null||!local.length||migrated.current===uid)return;
    migrated.current=uid;
    const known=new Set(remote.map(item=>item.id));
    void (async()=>{
      const keep:TrainingRequest[]=[];
      for(const item of local){
        if(known.has(item.id))continue;
        try{await sendRequest({id:item.id,customerUid:uid,email:item.email,pet:item.pet,species:item.species,programId:item.programId,programName:item.programName,price:item.price,date:item.date,time:item.time,mode:item.mode,notes:item.notes,status:'pending',trainerUid:'',trainerName:'',trainerPhone:'',createdAt:item.createdAt,updatedAt:item.createdAt});}
        catch{keep.push(item);}
      }
      try{localStorage.setItem(trainingRequestKey(),JSON.stringify(keep));}catch{}
      setLocal(keep);
    })();
  },[uid,remote,local]);
  const remoteIds=new Set((remote||[]).map(item=>item.id));
  const rows:Row[]=[...(remote||[]).map(fromRemote),...local.filter(item=>!remoteIds.has(item.id)).map(fromLocal)];
  const loading=uid===undefined||(!!uid&&remote===null);
  async function cancel(row:Row){
    setError('');
    try{
      if(row.remote)await cancelRequest(row.id);
      else{const next=local.filter(item=>item.id!==row.id);localStorage.setItem(trainingRequestKey(),JSON.stringify(next));setLocal(next);}
      setConfirming('');
    }catch(reason){setError((reason as {code?:string})?.code?firestoreMessage(reason):'Could not cancel this request. Please try again.');}
  }
  const now=Date.now();
  const isOpen=(row:Row)=>(row.status==='pending'||row.status==='confirmed')&&startsAt(row)>now;
  const sorted=[...rows].sort((a,b)=>startsAt(a)-startsAt(b));
  const upcoming=sorted.filter(isOpen);
  const past=sorted.filter(row=>!isOpen(row)).reverse();
  const total=rows.filter(row=>row.status!=='cancelled').length;
  const statusText=(row:Row,isPast:boolean)=>row.status==='cancelled'?'Cancelled':row.status==='completed'?'Completed':isPast?'Date passed':!row.remote?'Saved on this device':row.status==='confirmed'?'Confirmed':'Waiting for a trainer';
  const card=(row:Row)=>{
    const Icon=modeIcon[row.mode]||House;
    const image=trainingProducts.find(program=>program.id===row.programId)?.image;
    const open=isOpen(row);
    const label=statusText(row,!open&&(row.status==='pending'||row.status==='confirmed'));
    return <li key={row.id}><article className={`training-req-card${open?'':' is-past'}`}>
      <div className="training-req-photo">{image&&<img src={image} alt="" width="132" height="132" loading="lazy"/>}</div>
      <div className="training-req-main">
        <div className="training-req-top"><span className="training-req-tag">{row.species} · {row.pet}</span><span className={`training-req-status${row.status==='confirmed'&&open?' is-ok':open?'':' is-past'}`}><i/>{label}</span></div>
        <h3>{row.programName}</h3>
        <ul className="training-req-meta"><li><CalendarDays size={16}/>{remoteDate(row.date)}</li><li><Clock3 size={16}/>{row.time}</li><li><Icon size={16}/>{row.mode}</li>{row.status==='confirmed'&&row.trainerName&&<li><UserRound size={16}/>{row.trainerName}{row.trainerPhone?` · ${row.trainerPhone}`:''}</li>}{(row.status==='confirmed'||row.status==='completed')&&row.trainerName&&<li className="training-verified"><BadgeCheck size={16}/>PetMeta-verified trainer</li>}</ul>
        <div className="training-req-foot"><b>{money(row.price)}</b><small>Request #{row.id.slice(0,8).toUpperCase()}</small></div>
      </div>
      <div className="training-req-actions">
        <button type="button" className="is-primary" onClick={()=>onProgram(row.programId)}>View program <ArrowRight size={16}/></button>
        {open&&(confirming===row.id?<button type="button" className="is-danger" onClick={()=>void cancel(row)}><Trash2 size={15}/> Yes, cancel it</button>:<button type="button" className="is-ghost" onClick={()=>setConfirming(row.id)}><Trash2 size={15}/> Cancel request</button>)}
      </div>
    </article></li>;
  };
  return <section className="training-requests" aria-labelledby="training-requests-title">
    <nav className="training-crumbs" aria-label="Breadcrumb"><button type="button" onClick={onBack}>Pet Training</button><span>›</span><b aria-current="page">My training requests</b></nav>
    <header className="training-req-head"><div><span className="training-kicker">YOUR NEXT LITTLE STEP</span><h2 id="training-requests-title">My training requests</h2><p>Your booked sessions, with the soonest first.</p></div><div className="training-req-stats" aria-label={`${total} requests`}><b>{total}</b><span>Requests</span></div></header>
    <p className="training-req-note"><Info size={17}/> A trainer will accept your request, and you’ll see their name here once they do.</p>
    {error&&<p className="training-error" role="alert">{error}</p>}
    {loading&&<p className="training-req-note">Loading your requests…</p>}
    {!loading&&!rows.length&&!error&&<div className="training-empty"><CalendarDays size={42}/><h3>Make room for a new routine.</h3><p>Your training requests will appear here.</p><button type="button" className="training-cta" onClick={onBack}>Explore programs <ArrowRight size={17}/></button></div>}
    {upcoming.length>0&&<><h3 className="training-req-group">Upcoming <small>{upcoming.length}</small></h3><ul className="training-req-list">{upcoming.map(card)}</ul></>}
    {past.length>0&&<><h3 className="training-req-group">Earlier <small>{past.length}</small></h3><ul className="training-req-list">{past.map(card)}</ul></>}
    {rows.length>0&&<p style={{marginTop:22}}><button type="button" className="training-pill-btn" onClick={onBack}><ArrowLeft size={16}/> Back to all programs</button></p>}
  </section>;
}
