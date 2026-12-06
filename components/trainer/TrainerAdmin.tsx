'use client';
import '../../app/trainer.css';
import {useEffect,useState} from 'react';
import {onAuthStateChanged,type User} from 'firebase/auth';
import {auth} from '@/lib/firebase';
import {PawTrail} from './TrainerDog';
import {firestoreMessage,getTrainerDocuments,setTrainerStatus,watchTrainers,type DocImages,type TrainerProfile,type TrainerStatus} from '@/lib/trainer';

function Documents({uid,listed}:{uid:string;listed:string[]}){
  const [docs,setDocs]=useState<DocImages|null>(null);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  async function load(){setBusy(true);setError('');try{setDocs(await getTrainerDocuments(uid));}catch(e){setError(firestoreMessage(e));}setBusy(false);}
  if(!listed.length) return <p className="tr-warn">No documents uploaded.</p>;
  if(!docs) return <div><button type="button" className="tr-ghost" onClick={()=>void load()} disabled={busy}>{busy?'Loading…':'View documents ('+listed.length+')'}</button>{error&&<p className="tr-error" role="alert">{error}</p>}</div>;
  return <div className="tr-docs">{docs.certificate&&<figure><img src={docs.certificate} alt="Certificate"/><figcaption>Certificate</figcaption></figure>}{docs.idProof&&<figure><img src={docs.idProof} alt="ID proof"/><figcaption>ID proof</figcaption></figure>}</div>;
}

/** PetMeta team only. Needs the petmetaAdmin permission (see scripts/grant-admin.cjs). */
export default function TrainerAdmin(){
  const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);const [admin,setAdmin]=useState(false);
  const [rows,setRows]=useState<TrainerProfile[]>([]);const [error,setError]=useState('');
  useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setAdmin(false);if(!u){setReady(true);return;}void u.getIdTokenResult(true).then(r=>{setAdmin(r.claims.petmetaAdmin===true);setReady(true);}).catch(()=>setReady(true));}),[]);
  useEffect(()=>{if(!admin)return;return watchTrainers(setRows,e=>setError(firestoreMessage(e)));},[admin]);
  async function change(uid:string,status:TrainerStatus){setError('');try{await setTrainerStatus(uid,status);}catch(e){setError(firestoreMessage(e));}}
  const order={pending:0,approved:1,suspended:2};
  const sorted=[...rows].sort((a,b)=>order[a.status]-order[b.status]||a.name.localeCompare(b.name));
  return <div className="tr-app"><header className="tr-top"><div className="tr-brand"><img src="/branding/petmeta-logo-clean.png?v=5e19900cd6fb" alt="PetMeta" width="200" height="161"/><span>Trainer approvals</span></div><a className="tr-link" href="/admin">Partner review</a></header>
    <PawTrail/><main className="tr-main">
      {!ready&&<p className="tr-loading">Loading…</p>}
      {ready&&!user&&<section className="tr-card tr-message"><h2>Sign in first</h2><p>Sign in at <a href="/home">petmeta</a> with your PetMeta admin account, then return to this page.</p></section>}
      {ready&&user&&!admin&&<section className="tr-card tr-message"><h2>No access</h2><p>This account doesn’t have the PetMeta admin permission.</p></section>}
      {admin&&<><section className="tr-hero"><div><span className="tr-kicker">PETMETA TEAM</span><h1>Trainer applications</h1><p>Check each trainer’s certificate and ID, then approve. Approved trainers get a “Verified trainer” badge.</p></div><div className="tr-stats"><div><b>{rows.filter(r=>r.status==='pending').length}</b><span>Waiting</span></div><div><b>{rows.filter(r=>r.status==='approved').length}</b><span>Approved</span></div></div></section>
        {error&&<p className="tr-error" role="alert">{error}</p>}
        {sorted.length===0?<p className="tr-empty">No trainer has applied yet.</p>:<ul className="tr-list">{sorted.map(t=><li key={t.uid}><article className="tr-req">
          <div className="tr-req-top"><span className="tr-tag">{t.status==='pending'?'Waiting for review':t.status==='approved'?'Approved':'Suspended'}</span><b>{t.experience} yrs</b></div>
          <h3>{t.name}</h3><ul className="tr-meta"><li>{t.email}</li><li>{t.phone}</li><li>{t.city}</li></ul>
          <p className="tr-notes">{t.species.join(', ')} · {t.modes.join(', ')}</p><p className="tr-cert"><b>Certification:</b> {t.certification||'Not provided'}</p>{t.profileLink&&/^https?:\/\//i.test(t.profileLink)&&<p className="tr-cert"><b>Profile:</b> <a href={t.profileLink} target="_blank" rel="noopener noreferrer nofollow">{t.profileLink}</a></p>}{t.bio&&<p className="tr-notes">“{t.bio}”</p>}<Documents uid={t.uid} listed={t.documents||[]}/>
          <div className="tr-req-actions">{t.status!=='approved'&&<button type="button" className="tr-cta" onClick={()=>void change(t.uid,'approved')}>Approve</button>}{t.status!=='suspended'&&<button type="button" className="tr-ghost" onClick={()=>void change(t.uid,'suspended')}>Suspend</button>}</div>
        </article></li>)}</ul>}</>}
    </main></div>;
}
