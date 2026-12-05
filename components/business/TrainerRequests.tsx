'use client';
import {useEffect,useMemo,useState} from 'react';
import {onAuthStateChanged,type User} from 'firebase/auth';
import {CalendarDays,Check,Clock3,Home,MapPin,MonitorPlay,PawPrint,X} from 'lucide-react';
import {auth} from '../../lib/firebase';
import {respondToBooking,startMs,statusLabel,trainerProfile,watchAllBookings,type RequestStatus,type TrainingBooking} from '../../lib/training-requests';
import {Badge,Button,Detail,Empty,Field} from './ui';

const times=['09:00','11:00','14:00','16:00','18:00'];
const modeIcon={'Home training':Home,'Training centre':MapPin,'Online guidance':MonitorPlay};
const label=(date:string)=>new Date(`${date}T12:00`).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const tabs:[string,RequestStatus[]][]=[['New',['Pending']],['Upcoming',['Accepted','Rescheduled']],['History',['Declined','Cancelled','Completed']]];
const isoToday=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};

export default function TrainerRequests(){
  const [user,setUser]=useState<User|null>(auth.currentUser);
  const [ready,setReady]=useState(false);
  const [trainer,setTrainer]=useState<{name:string}|null|undefined>(undefined);
  const [items,setItems]=useState<TrainingBooking[]>([]);
  const [error,setError]=useState('');
  const [tab,setTab]=useState(0);
  const [open,setOpen]=useState('');
  const [mode,setMode]=useState<'accept'|'decline'|'reschedule'|'complete'>('accept');
  const [note,setNote]=useState('');
  const [date,setDate]=useState('');
  const [time,setTime]=useState(times[0]);
  const [busy,setBusy]=useState(false);
  const [toast,setToast]=useState('');
  useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true);}),[]);
  useEffect(()=>{setTrainer(undefined);if(!user)return;let live=true;void trainerProfile(user.uid).then(p=>{if(live)setTrainer(p);});return()=>{live=false;};},[user]);
  useEffect(()=>{if(!trainer)return;return watchAllBookings(next=>{setItems(next);setError('');},e=>setError(e.message));},[trainer]);
  const grouped=useMemo(()=>tabs.map(([,statuses])=>items.filter(i=>statuses.includes(i.status)).sort((a,b)=>startMs(a)-startMs(b))),[items]);
  function pick(item:TrainingBooking,next:typeof mode){setOpen(open===item.id&&mode===next?'':item.id);setMode(next);setNote('');setDate(item.date);setTime(times.includes(item.time)?item.time:times[0]);setError('');}
  async function submit(item:TrainingBooking){
    if(!trainer)return;setBusy(true);
    try{
      await respondToBooking(item.id,trainer.name,mode==='reschedule'?{kind:'reschedule',note,date,time}:{kind:mode,note});
      setToast(mode==='accept'?'Accepted. The customer can see your reply.':mode==='decline'?'Declined. The customer has been told.':mode==='reschedule'?'New time suggested to the customer.':'Marked as completed.');setOpen('');setNote('');
    }catch(e){setError(e instanceof Error?e.message:'Could not send your reply.');}
    finally{setBusy(false);}
  }
  if(!ready||(user&&trainer===undefined))return <p className="bm-note">Loading training requests…</p>;
  if(!user)return <Empty title="Sign in to manage training requests." detail="Use the trainer account that PetMeta set up for you."/>;
  if(!trainer)return <><Empty title="This account isn’t set up as a trainer yet." detail="Ask a PetMeta admin to add your account as a trainer, then reopen this page."/><div className="bm-card"><h3>Your account ID</h3><p>Share this with the admin so they can add you:</p><Detail label="User ID" value={<code style={{wordBreak:'break-all'}}>{user.uid}</code>}/></div></>;
  const list=grouped[tab];
  return <>
    <div className="bm-page-lead"><span className="bm-eyebrow">PET TRAINING</span><h2>Training requests</h2><p>Accept a session, suggest another time, or decline. Customers see your reply straight away.</p></div>
    <div className="bm-chips" role="tablist" aria-label="Request status">{tabs.map(([name],i)=><button key={name} role="tab" aria-selected={tab===i} className={tab===i?'active':''} onClick={()=>{setTab(i);setOpen('');}}>{name} ({grouped[i].length})</button>)}</div>
    {toast&&<div className="bm-note" role="status"><Check size={18}/>{toast}</div>}
    {error&&<div className="bm-error" role="alert">{error}</div>}
    {!list.length&&<Empty title={tab===0?'No new requests.':tab===1?'Nothing scheduled yet.':'No past requests.'} detail="New requests from customers appear here automatically."/>}
    {list.map(item=>{
      const Icon=modeIcon[item.mode]||Home,mine=!item.trainerUid||item.trainerUid===user.uid;
      const canRespond=mine&&(item.status==='Pending'||item.status==='Rescheduled'||item.status==='Accepted');
      return <article className="bm-card" key={item.id}>
        <div className="bm-between"><h3><PawPrint size={17}/> {item.pet} · {item.species}</h3><Badge>{item.status==='Pending'?'New':statusLabel[item.status]}</Badge></div>
        <p><b>{item.programName}</b> · ₹{item.price.toLocaleString('en-IN')}</p>
        <Detail label="Requested" value={<><CalendarDays size={14}/> {label(item.date)} · <Clock3 size={14}/> {item.time}</>}/>
        <Detail label="Type" value={<><Icon size={14}/> {item.mode}</>}/>
        <Detail label="Contact" value={<a href={`mailto:${item.email}`}>{item.email}</a>}/>
        {item.notes&&<Detail label="Customer notes" value={item.notes}/>}
        {item.status==='Rescheduled'&&item.proposedDate&&<Detail label="You suggested" value={`${label(item.proposedDate)} · ${item.proposedTime} — waiting for the customer`}/>}
        {item.trainerNote&&<Detail label="Your note" value={item.trainerNote}/>}
        {item.trainerName&&item.trainerUid!==user.uid&&<Detail label="Handled by" value={item.trainerName}/>}
        {canRespond&&<div className="bm-actions" style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
          {item.status==='Pending'&&<Button onClick={()=>pick(item,'accept')}><Check size={15}/> Accept</Button>}
          {item.status!=='Rescheduled'&&<Button secondary onClick={()=>pick(item,'reschedule')}><Clock3 size={15}/> Suggest another time</Button>}
          {item.status==='Pending'&&<Button secondary onClick={()=>pick(item,'decline')}><X size={15}/> Decline</Button>}
          {item.status==='Accepted'&&startMs(item)<=Date.now()+86400000&&<Button secondary onClick={()=>pick(item,'complete')}><Check size={15}/> Mark completed</Button>}
        </div>}
        {open===item.id&&<form className="bm-form" style={{marginTop:12}} onSubmit={e=>{e.preventDefault();void submit(item);}}>
          {mode==='reschedule'&&<><Field label="New date"><input type="date" min={isoToday()} value={date} required onChange={e=>setDate(e.target.value)}/></Field><Field label="New time"><select value={time} onChange={e=>setTime(e.target.value)}>{times.map(t=><option key={t}>{t}</option>)}</select></Field></>}
          <Field label={mode==='decline'?'Reason (shown to the customer)':'Message to the customer (optional)'}><textarea rows={3} maxLength={500} value={note} onChange={e=>setNote(e.target.value)} placeholder={mode==='accept'?'e.g. Looking forward to meeting Buddy!':mode==='decline'?'e.g. I’m not available on that day.':'Add a short note'}/></Field>
          <Button type="submit" disabled={busy}>{busy?'Sending…':mode==='accept'?'Confirm accept':mode==='decline'?'Confirm decline':mode==='reschedule'?'Send new time':'Mark completed'}</Button>
        </form>}
      </article>;
    })}
  </>;
}
