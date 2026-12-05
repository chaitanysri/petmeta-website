'use client';
import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {onAuthStateChanged,type User} from 'firebase/auth';
import {auth} from '@/lib/firebase';
import {respondToBooking,startMs,statusLabel,trainerProfile,watchAllBookings,type RequestStatus,type TrainingBooking} from '@/lib/training-requests';

const times=['09:00','11:00','14:00','16:00','18:00'];
const dateLabel=(date:string)=>new Date(`${date}T12:00`).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const tabs:[string,RequestStatus[]][]=[['New',['Pending']],['Upcoming',['Accepted','Rescheduled']],['History',['Declined','Cancelled','Completed']]];
const isoToday=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
type Action='accept'|'decline'|'reschedule'|'complete';

export default function TrainerDashboard(){
  const [user,setUser]=useState<User|null>(auth.currentUser);
  const [ready,setReady]=useState(false);
  const [trainer,setTrainer]=useState<{name:string}|null|undefined>(undefined);
  const [items,setItems]=useState<TrainingBooking[]>([]);
  const [error,setError]=useState('');
  const [tab,setTab]=useState(0);
  const [open,setOpen]=useState('');
  const [action,setAction]=useState<Action>('accept');
  const [note,setNote]=useState('');
  const [date,setDate]=useState('');
  const [time,setTime]=useState(times[0]);
  const [busy,setBusy]=useState(false);
  const [toast,setToast]=useState('');
  useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true);}),[]);
  useEffect(()=>{setTrainer(undefined);if(!user)return;let live=true;void trainerProfile(user.uid).then(p=>{if(live)setTrainer(p);});return()=>{live=false;};},[user]);
  useEffect(()=>{if(!trainer)return;return watchAllBookings(next=>{setItems(next);setError('');},e=>setError(e.message));},[trainer]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),4000);return()=>clearTimeout(t);},[toast]);
  const grouped=useMemo(()=>tabs.map(([,statuses])=>items.filter(i=>statuses.includes(i.status)).sort((a,b)=>startMs(a)-startMs(b))),[items]);

  function pick(item:TrainingBooking,next:Action){setOpen(open===item.id&&action===next?'':item.id);setAction(next);setNote('');setDate(item.date);setTime(times.includes(item.time)?item.time:times[0]);setError('');}
  async function submit(item:TrainingBooking){
    if(!trainer)return;setBusy(true);
    try{
      await respondToBooking(item.id,trainer.name,action==='reschedule'?{kind:'reschedule',note,date,time}:{kind:action,note});
      setToast(action==='accept'?'Accepted. The customer can see your reply.':action==='decline'?'Declined. The customer can see your reply.':action==='reschedule'?'New time sent to the customer.':'Marked as completed.');
      setOpen('');setNote('');setError('');
    }catch(e){setError(e instanceof Error?e.message:'Could not send your reply.');}
    finally{setBusy(false);}
  }

  if(!ready||(user&&trainer===undefined))return <p className="tr-note">Loading…</p>;
  if(!user)return <section className="tr-empty"><h1>Trainer dashboard</h1><p>Sign in with your trainer account to see booking requests.</p><Link className="tr-btn" href="/login?next=/trainer">Trainer sign in</Link></section>;
  if(!trainer)return <section className="tr-empty"><h1>Not set up as a trainer yet</h1><p>Ask a PetMeta admin to add your account as a trainer, then refresh this page.</p><p className="tr-small">Your account ID (share this with the admin):</p><code>{user.uid}</code></section>;

  const list=grouped[tab];
  return <>
    <Link className="tr-back" href="/home">← Back to Home</Link>
    <header className="tr-head"><div><span className="tr-kicker">PET TRAINING</span><h1>Trainer dashboard</h1><p>Hi {trainer.name}. Accept a session, suggest another time, or decline. Customers see your reply straight away.</p></div></header>
    <div className="tr-tabs" role="tablist" aria-label="Request status">{tabs.map(([name],i)=><button key={name} type="button" role="tab" aria-selected={tab===i} className={tab===i?'is-active':''} onClick={()=>{setTab(i);setOpen('');}}>{name} <b>{grouped[i].length}</b></button>)}</div>
    {toast&&<p className="tr-toast" role="status">{toast}</p>}
    {error&&<p className="tr-error" role="alert">{error}</p>}
    {!list.length&&<p className="tr-empty-line">{tab===0?'No new requests right now.':tab===1?'Nothing scheduled yet.':'No past requests.'} New bookings appear here automatically.</p>}
    <ul className="tr-list">
    {list.map(item=>{
      const mine=!item.trainerUid||item.trainerUid===user.uid;
      const canRespond=mine&&['Pending','Accepted','Rescheduled'].includes(item.status);
      return <li key={item.id}><article className="tr-card">
        <div className="tr-top"><h2>{item.pet} <small>· {item.species}</small></h2><span className={`tr-status is-${item.status.toLowerCase()}`}>{item.status==='Pending'?'New request':statusLabel[item.status]}</span></div>
        <p className="tr-program">{item.programName} · ₹{item.price.toLocaleString('en-IN')}</p>
        <dl className="tr-meta">
          <div><dt>Requested</dt><dd>{dateLabel(item.date)} · {item.time}</dd></div>
          <div><dt>Type</dt><dd>{item.mode}</dd></div>
          <div><dt>Contact</dt><dd><a href={`mailto:${item.email}`}>{item.email}</a></dd></div>
          {item.notes&&<div className="tr-wide"><dt>Customer notes</dt><dd>{item.notes}</dd></div>}
          {item.status==='Rescheduled'&&item.proposedDate&&<div className="tr-wide"><dt>You suggested</dt><dd>{dateLabel(item.proposedDate)} · {item.proposedTime} — waiting for the customer</dd></div>}
          {item.trainerNote&&<div className="tr-wide"><dt>Your note</dt><dd>{item.trainerNote}</dd></div>}
          {item.trainerName&&item.trainerUid!==user.uid&&<div><dt>Handled by</dt><dd>{item.trainerName}</dd></div>}
        </dl>
        {canRespond&&<div className="tr-actions">
          {item.status==='Pending'&&<button type="button" className="tr-btn" onClick={()=>pick(item,'accept')}>Accept</button>}
          {item.status!=='Rescheduled'&&<button type="button" className="tr-btn tr-ghost" onClick={()=>pick(item,'reschedule')}>Suggest another time</button>}
          {item.status==='Pending'&&<button type="button" className="tr-btn tr-ghost tr-danger" onClick={()=>pick(item,'decline')}>Decline</button>}
          {item.status==='Accepted'&&startMs(item)<=Date.now()+86400000&&<button type="button" className="tr-btn tr-ghost" onClick={()=>pick(item,'complete')}>Mark completed</button>}
        </div>}
        {open===item.id&&<form className="tr-form" onSubmit={e=>{e.preventDefault();void submit(item);}}>
          {action==='reschedule'&&<div className="tr-row"><label>New date<input type="date" min={isoToday()} value={date} required onChange={e=>setDate(e.target.value)}/></label><label>New time<select value={time} onChange={e=>setTime(e.target.value)}>{times.map(t=><option key={t}>{t}</option>)}</select></label></div>}
          <label>{action==='decline'?'Reason (shown to the customer)':'Message to the customer (optional)'}<textarea rows={3} maxLength={500} value={note} onChange={e=>setNote(e.target.value)} placeholder={action==='accept'?'e.g. Looking forward to meeting your pet!':action==='decline'?'e.g. I’m not available on that day.':'Add a short note'}/></label>
          <button type="submit" className="tr-btn" disabled={busy}>{busy?'Sending…':action==='accept'?'Confirm accept':action==='decline'?'Confirm decline':action==='reschedule'?'Send new time':'Mark completed'}</button>
        </form>}
      </article></li>;
    })}
    </ul>
  </>;
}
