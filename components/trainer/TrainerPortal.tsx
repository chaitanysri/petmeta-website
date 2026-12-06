'use client';
import '../../app/trainer.css';
import {useEffect,useRef,useState,type FormEvent,type ReactNode} from 'react';
import {onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,type User} from 'firebase/auth';
import {ArrowLeft,ArrowRight,BadgeCheck,CalendarDays,Check,CheckCircle2,Clock3,Hourglass,LogOut,Mail,MapPin,PawPrint,RefreshCw,ShieldAlert,Users} from 'lucide-react';
import {auth} from '@/lib/firebase';
import {Butterflies,Meadow,TrainerGarden} from './TrainerDog';
import {authErrorMessage} from '@/lib/auth-errors';
import {acceptRequest,compressImage,completeRequest,createTrainer,dateText,emptyDraft,firestoreMessage,getTrainer,releaseRequest,startsAt,trainerModes,trainerSpecies,updateTrainer,validateAbout,validateProfile,validateVerification,watchOpenRequests,watchTrainerRequests,type DocImages,type ProfileDraft,type RemoteRequest,type TrainerProfile} from '@/lib/trainer';

const draftOf=(p:TrainerProfile):ProfileDraft=>({name:p.name,phone:p.phone,city:p.city,experience:p.experience,bio:p.bio,certification:p.certification||'',profileLink:p.profileLink||'',species:p.species,modes:p.modes});
type DocFiles={certificate?:File;idProof?:File};
async function toImages(files:DocFiles):Promise<DocImages>{const out:DocImages={};if(files.certificate)out.certificate=await compressImage(files.certificate);if(files.idProof)out.idProof=await compressImage(files.idProof);return out;}
const toggle=(list:string[],value:string)=>list.includes(value)?list.filter(v=>v!==value):[...list,value];

function Shell({user,narrow,children}:{user:User|null;narrow:boolean;children:ReactNode}){
  return <div className={`tr-app${narrow?' is-narrow':''}`}>
    <header className="tr-top"><div className="tr-brand"><img src="/branding/petmeta-logo-clean.png?v=5e19900cd6fb" alt="PetMeta" width="200" height="161"/><span>Trainer portal</span></div>
      <div className="tr-top-actions"><a className="tr-link" href="/home">Back to PetMeta</a>{user&&<button type="button" className="tr-ghost" onClick={()=>void signOut(auth)}><LogOut size={16}/> Sign out</button>}</div></header>
    {narrow&&<Meadow/>}<main className="tr-main">{children}</main>{narrow&&<Butterflies/>}
  </div>;
}

function AboutFields({draft,onChange}:{draft:ProfileDraft;onChange:(d:ProfileDraft)=>void}){
  const set=(k:keyof ProfileDraft)=>(e:{target:{value:string}})=>onChange({...draft,[k]:e.target.value});
  return <div className="tr-fields">
    <label>Full name<input value={draft.name} onChange={set('name')} autoComplete="name" maxLength={80}/></label>
    <label>Phone<input value={draft.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" maxLength={20}/></label>
    <label>City<input value={draft.city} onChange={set('city')} maxLength={80}/></label>
    <label>Years of experience<input value={draft.experience} onChange={set('experience')} inputMode="numeric" maxLength={2}/></label>
    <fieldset className="tr-wide"><legend>Pets you train</legend><div className="tr-chips">{trainerSpecies.map(s=><button type="button" key={s} aria-pressed={draft.species.includes(s)} onClick={()=>onChange({...draft,species:toggle(draft.species,s)})}>{s}</button>)}</div></fieldset>
    <fieldset className="tr-wide"><legend>Training types you offer</legend><div className="tr-chips">{trainerModes.map(m=><button type="button" key={m} aria-pressed={draft.modes.includes(m)} onClick={()=>onChange({...draft,modes:toggle(draft.modes,m)})}>{m}</button>)}</div></fieldset>
  </div>;
}

function VerifyFields({draft,onChange,docs,onDocs,existing=[]}:{draft:ProfileDraft;onChange:(d:ProfileDraft)=>void;docs:DocFiles;onDocs:(d:DocFiles)=>void;existing?:string[]}){
  const set=(k:keyof ProfileDraft)=>(e:{target:{value:string}})=>onChange({...draft,[k]:e.target.value});
  const pick=(k:keyof DocFiles)=>(e:{target:{files:FileList|null}})=>onDocs({...docs,[k]:e.target.files?.[0]});
  return <div className="tr-fields">
    <div className="tr-wide tr-verify"><b><BadgeCheck size={18}/> Why we ask</b><p>We check every trainer before they can receive requests. Customers see a “Verified trainer” badge once you’re approved.</p></div>
    <label className="tr-wide">Certification or qualification<input value={draft.certification} onChange={set('certification')} maxLength={120} placeholder="e.g. Certified Dog Trainer (KCI)"/><small>Write “None” if you have no formal certificate.</small></label>
    <label>Certificate photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick('certificate')}/><small>{docs.certificate?docs.certificate.name:existing.includes('certificate')?'Uploaded ✓ Choose a file to replace it.':'JPG, PNG or WebP'}</small></label>
    <label>ID proof photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick('idProof')}/><small>{docs.idProof?docs.idProof.name:existing.includes('idProof')?'Uploaded ✓ Choose a file to replace it.':'Seen only by the PetMeta team'}</small></label>
    <p className="tr-wide tr-hint">Upload at least one document. Only the PetMeta team can see it.</p>
    <label className="tr-wide"><span>Website or social profile <small>(optional)</small></span><input value={draft.profileLink} onChange={set('profileLink')} inputMode="url" maxLength={200} placeholder="https://instagram.com/yourpage"/></label>
    <label className="tr-wide"><span>About you <small>(optional)</small></span><textarea value={draft.bio} onChange={set('bio')} rows={2} maxLength={600} placeholder="Your approach, qualifications and the pets you enjoy working with."/></label>
  </div>;
}

/** All fields on one page, used when a trainer edits their profile. */
function Fields(props:{draft:ProfileDraft;onChange:(d:ProfileDraft)=>void;docs:DocFiles;onDocs:(d:DocFiles)=>void;existing?:string[]}){
  return <><AboutFields draft={props.draft} onChange={props.onChange}/><VerifyFields {...props}/></>;
}

function Stepper({labels,current}:{labels:string[];current:number}){
  return <ol className="tr-steps" aria-label="Progress">{labels.map((label,i)=><li key={label} className={i<current?'is-done':i===current?'is-now':''} aria-current={i===current?'step':undefined}><span>{i<current?<Check size={14}/>:i+1}</span>{label}</li>)}</ol>;
}

type WizardValues={email:string;password:string;draft:ProfileDraft;images:DocImages};
function Wizard({withAccount,submitLabel,onSubmit}:{withAccount:boolean;submitLabel:string;onSubmit:(v:WizardValues)=>Promise<void>}){
  const labels=[...(withAccount?['Account']:[]),'About you','Verification'];
  const [step,setStep]=useState(0);
  const [email,setEmail]=useState('');const [password,setPassword]=useState('');
  const [draft,setDraft]=useState<ProfileDraft>(emptyDraft);const [docs,setDocs]=useState<DocFiles>({});
  const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  const key=labels[step];const last=step===labels.length-1;
  function check():string|null{
    if(key==='Account'){
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address.';
      if(password.length<8) return 'Choose a password with at least 8 characters.';
      return null;
    }
    if(key==='About you') return validateAbout(draft);
    return validateVerification(draft)||(!docs.certificate&&!docs.idProof?'Upload a photo of your certificate or ID proof so we can verify you.':null);
  }
  async function submit(e:FormEvent){
    e.preventDefault();setError('');
    const problem=check();if(problem){setError(problem);return;}
    if(!last){setStep(step+1);return;}
    setBusy(true);
    try{await onSubmit({email:email.trim(),password,draft,images:await toImages(docs)});}
    catch(reason){const code=(reason as {code?:string})?.code;setError(code?.startsWith('auth/')?authErrorMessage(reason):code?firestoreMessage(reason):reason instanceof Error?reason.message:'Something went wrong. Please try again.');}
    setBusy(false);
  }
  return <form onSubmit={submit} noValidate className="tr-wizard">
    <Stepper labels={labels} current={step}/>
    {key==='Account'&&<div className="tr-fields"><label className="tr-wide">Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label><label className="tr-wide">Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/><small>At least 8 characters.</small></label></div>}
    {key==='About you'&&<AboutFields draft={draft} onChange={setDraft}/>}
    {key==='Verification'&&<VerifyFields draft={draft} onChange={setDraft} docs={docs} onDocs={setDocs}/>}
    {error&&<p className="tr-error" role="alert">{error}</p>}
    <div className="tr-wizard-actions">
      {step>0&&<button type="button" className="tr-ghost" onClick={()=>{setError('');setStep(step-1);}}><ArrowLeft size={16}/> Back</button>}
      <button type="submit" className="tr-cta" disabled={busy}>{busy?'Please wait…':last?submitLabel:'Continue'} {!busy&&<ArrowRight size={17}/>}</button>
    </div>
  </form>;
}

function Split({title,intro,children}:{title:string;intro:string;children:ReactNode}){
  const perks=['Requests from pet parents for the pets you train','A “Verified trainer” badge that builds trust','You choose which sessions to accept','Manage every session from one dashboard'];
  return <div className="tr-split">
    <aside className="tr-side"><span className="tr-kicker">FOR PET TRAINERS</span><h1>{title}</h1><p>{intro}</p>
      <ul className="tr-perks">{perks.map(perk=><li key={perk}><CheckCircle2 size={18}/>{perk}</li>)}</ul>
      <p className="tr-side-note"><Users size={16}/> Every trainer is reviewed by the PetMeta team.</p><TrainerGarden/></aside>
    <div>{children}</div>
  </div>;
}

function AuthCard({onBusy,onDone}:{onBusy:(b:boolean)=>void;onDone:()=>void}){
  const [tab,setTab]=useState<'signin'|'register'>('signin');
  const [email,setEmail]=useState('');const [password,setPassword]=useState('');
  const [error,setError]=useState('');const [info,setInfo]=useState('');const [busy,setBusy]=useState(false);
  async function signin(e:FormEvent){
    e.preventDefault();setError('');setInfo('');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){setError('Enter a valid email address.');return;}
    setBusy(true);
    try{await signInWithEmailAndPassword(auth,email.trim(),password);}catch(reason){setError(authErrorMessage(reason));}
    setBusy(false);
  }
  async function reset(){
    setError('');setInfo('');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){setError('Enter your email above first.');return;}
    try{await sendPasswordResetEmail(auth,email.trim());setInfo('Password reset email sent. Check your inbox.');}catch(reason){setError(authErrorMessage(reason));}
  }
  async function register(v:WizardValues){
    onBusy(true);
    try{const cred=await createUserWithEmailAndPassword(auth,v.email,v.password);await createTrainer(cred.user.uid,v.email,v.draft,v.images);onBusy(false);onDone();}
    catch(reason){onBusy(false);throw reason;}
  }
  return <Split title={tab==='signin'?'Welcome back, trainer':'Grow your training practice'} intro={tab==='signin'?'Sign in to see new training requests and manage your sessions.':'Join PetMeta to meet pet parents who need a trainer like you.'}>
    <section className="tr-card tr-auth" aria-label="Trainer account">
      <div className="tr-tabs" role="tablist"><button type="button" role="tab" aria-selected={tab==='signin'} onClick={()=>{setTab('signin');setError('');}}>Sign in</button><button type="button" role="tab" aria-selected={tab==='register'} onClick={()=>{setTab('register');setError('');}}>Register</button></div>
      {tab==='signin'?<form onSubmit={signin} noValidate>
        <div className="tr-fields"><label className="tr-wide">Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label><label className="tr-wide">Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></label></div>
        {error&&<p className="tr-error" role="alert">{error}</p>}{info&&<p className="tr-info" role="status">{info}</p>}
        <button type="submit" className="tr-cta" disabled={busy}>{busy?'Please wait…':'Sign in'} {!busy&&<ArrowRight size={17}/>}</button>
        <button type="button" className="tr-textbtn" onClick={()=>void reset()}>Forgot password?</button>
      </form>:<Wizard withAccount submitLabel="Create trainer account" onSubmit={register}/>}
    </section>
  </Split>;
}

function ProfileForm({title,intro,initial,submitLabel,existing=[],requireDocs,onSubmit}:{title:string;intro:string;initial:ProfileDraft;submitLabel:string;existing?:string[];requireDocs:boolean;onSubmit:(d:ProfileDraft,docs:DocImages)=>Promise<void>}){
  const [draft,setDraft]=useState(initial);const [docs,setDocs]=useState<DocFiles>({});const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [done,setDone]=useState(false);
  async function submit(e:FormEvent){
    e.preventDefault();setError('');setDone(false);
    const problem=validateProfile(draft);if(problem){setError(problem);return;}
    if(requireDocs&&!docs.certificate&&!docs.idProof&&!existing.length){setError('Upload a photo of your certificate or ID proof so we can verify you.');return;}
    setBusy(true);
    try{await onSubmit(draft,await toImages(docs));setDocs({});setDone(true);}
    catch(reason){const code=(reason as {code?:string})?.code;setError(code?firestoreMessage(reason):reason instanceof Error?reason.message:'Something went wrong. Please try again.');}
    setBusy(false);
  }
  return <section className="tr-card tr-auth"><span className="tr-kicker">TRAINER PROFILE</span><h2>{title}</h2><p>{intro}</p>
    <form onSubmit={submit} noValidate><Fields draft={draft} onChange={setDraft} docs={docs} onDocs={setDocs} existing={existing}/>{error&&<p className="tr-error" role="alert">{error}</p>}{done&&<p className="tr-info" role="status">Saved.</p>}<button type="submit" className="tr-cta" disabled={busy}>{busy?'Saving…':submitLabel}</button></form></section>;
}

function Message({icon,title,children}:{icon:ReactNode;title:string;children:ReactNode}){return <section className="tr-card tr-message"><div className="tr-message-icon">{icon}</div><h2>{title}</h2>{children}</section>;}

function RequestCard({r,actions,showContact}:{r:RemoteRequest;actions:ReactNode;showContact?:boolean}){
  return <li><article className="tr-req">
    <div className="tr-req-top"><span className="tr-tag">{r.species} · {r.pet}</span><b>₹{r.price.toLocaleString('en-IN')}</b></div>
    <h3>{r.programName}</h3>
    <ul className="tr-meta"><li><CalendarDays size={15}/>{dateText(r.date)}</li><li><Clock3 size={15}/>{r.time}</li><li><MapPin size={15}/>{r.mode}</li></ul>
    {r.notes&&<p className="tr-notes">“{r.notes}”</p>}
    {showContact&&<p className="tr-contact"><Mail size={15}/> <a href={`mailto:${r.email}`}>{r.email}</a></p>}
    <div className="tr-req-actions">{actions}</div>
  </article></li>;
}

function Dashboard({profile,onProfile}:{profile:TrainerProfile;onProfile:(p:TrainerProfile)=>void}){
  const [tab,setTab]=useState<'new'|'mine'|'profile'>('new');
  const [open,setOpen]=useState<RemoteRequest[]>([]);const [mine,setMine]=useState<RemoteRequest[]>([]);
  const [error,setError]=useState('');const [working,setWorking]=useState('');
  useEffect(()=>{const a=watchOpenRequests(setOpen,e=>setError(firestoreMessage(e)));const b=watchTrainerRequests(profile.uid,setMine,e=>setError(firestoreMessage(e)));return()=>{a();b();};},[profile.uid]);
  const now=Date.now();
  const fresh=open.filter(r=>profile.species.includes(r.species)&&startsAt(r)>now).sort((a,b)=>startsAt(a)-startsAt(b));
  const upcoming=mine.filter(r=>r.status==='confirmed').sort((a,b)=>startsAt(a)-startsAt(b));
  const done=mine.filter(r=>r.status==='completed'||r.status==='cancelled').sort((a,b)=>startsAt(b)-startsAt(a));
  async function run(id:string,fn:()=>Promise<void>,failure:string){setWorking(id);setError('');try{await fn();}catch(reason){const code=(reason as {code?:string})?.code;setError(code==='permission-denied'?failure:firestoreMessage(reason));}setWorking('');}
  return <>
    <section className="tr-hero"><div><span className="tr-kicker">WELCOME BACK</span><h1>Hello, {profile.name.split(' ')[0]}</h1><p>{profile.city} · {profile.species.join(', ')}</p><span className="tr-verified"><BadgeCheck size={15}/> PetMeta-verified trainer</span></div>
      <div className="tr-stats"><div><b>{fresh.length}</b><span>New requests</span></div><div><b>{upcoming.length}</b><span>Upcoming</span></div><div><b>{mine.filter(r=>r.status==='completed').length}</b><span>Completed</span></div></div></section>
    <div className="tr-tabs tr-tabs-wide" role="tablist">{([['new','New requests'],['mine','My sessions'],['profile','My profile']] as const).map(([id,label])=><button type="button" role="tab" key={id} aria-selected={tab===id} onClick={()=>setTab(id)}>{label}{id==='new'&&fresh.length>0&&<em>{fresh.length}</em>}</button>)}</div>
    {error&&<p className="tr-error" role="alert">{error}</p>}
    {tab==='new'&&(fresh.length?<ul className="tr-list">{fresh.map(r=><RequestCard key={r.id} r={r} actions={<button type="button" className="tr-cta" disabled={working===r.id} onClick={()=>void run(r.id,()=>acceptRequest(r.id,profile),'Another trainer already accepted this request.')}>{working===r.id?'Accepting…':'Accept request'} <CheckCircle2 size={16}/></button>}/>)}</ul>:<Message icon={<PawPrint size={34}/>} title="No new requests right now"><p>Requests for {profile.species.join(', ').toLowerCase()} appear here as soon as customers book. Check back soon.</p></Message>)}
    {tab==='mine'&&<>
      <h2 className="tr-group">Upcoming sessions <small>{upcoming.length}</small></h2>
      {upcoming.length?<ul className="tr-list">{upcoming.map(r=><RequestCard key={r.id} r={r} showContact actions={<><button type="button" className="tr-cta" disabled={working===r.id} onClick={()=>void run(r.id,()=>completeRequest(r.id),'This session can’t be updated.')}>Mark completed</button><button type="button" className="tr-ghost" disabled={working===r.id} onClick={()=>void run(r.id,()=>releaseRequest(r.id),'This session can’t be updated.')}>Release</button></>}/>)}</ul>:<p className="tr-empty">No upcoming sessions yet. Accept a request to see it here.</p>}
      {done.length>0&&<><h2 className="tr-group">Earlier <small>{done.length}</small></h2><ul className="tr-list">{done.map(r=><RequestCard key={r.id} r={r} showContact actions={<span className="tr-pill">{r.status==='completed'?'Completed':'Cancelled by customer'}</span>}/>)}</ul></>}
    </>}
    {tab==='profile'&&<ProfileForm title="Edit your profile" intro="Keep your details up to date so we send you the right requests." initial={draftOf(profile)} submitLabel="Save changes" existing={profile.documents||[]} requireDocs={false} onSubmit={async(d,docs)=>{onProfile(await updateTrainer(profile,d,docs));}}/>}
  </>;
}

export default function TrainerPortal(){
  const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);
  const [profile,setProfile]=useState<TrainerProfile|null|undefined>(undefined);
  const [loadError,setLoadError]=useState('');const [reload,setReload]=useState(0);
  const registering=useRef(false);
  useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true);if(!u){setProfile(undefined);setLoadError('');}}),[]);
  useEffect(()=>{
    if(!user)return;let live=true;setLoadError('');
    getTrainer(user.uid).then(p=>{if(live&&!(p===null&&registering.current))setProfile(p);}).catch(e=>{if(live)setLoadError(firestoreMessage(e));});
    return()=>{live=false;};
  },[user,reload]);
  let body:ReactNode;
  if(!ready) body=<p className="tr-loading">Loading…</p>;
  else if(!user) body=<AuthCard onBusy={b=>{registering.current=b;}} onDone={()=>setReload(n=>n+1)}/>;
  else if(loadError) body=<Message icon={<ShieldAlert size={34}/>} title="We couldn’t open your trainer account"><p>{loadError}</p><button type="button" className="tr-cta" onClick={()=>setReload(n=>n+1)}><RefreshCw size={16}/> Try again</button></Message>;
  else if(profile===undefined) body=<p className="tr-loading">Loading your account…</p>;
  else if(profile===null) body=<Split title="Almost there" intro={`You’re signed in as ${user.email}. Add your training details to apply as a trainer.`}><section className="tr-card tr-auth" aria-label="Create trainer profile"><Wizard withAccount={false} submitLabel="Apply as a trainer" onSubmit={async v=>{setProfile(await createTrainer(user.uid,user.email||'',v.draft,v.images));}}/></section></Split>;
  else if(profile.status==='pending') body=<Message icon={<Hourglass size={34}/>} title="Your application is being reviewed"><p>Thanks, {profile.name.split(' ')[0]}. The PetMeta team is checking your certificate and details. Once you’re approved, you’ll get a “Verified trainer” badge and new training requests will appear here automatically.</p><p className="tr-pill">Status: Under review</p><button type="button" className="tr-ghost" onClick={()=>setReload(n=>n+1)}><RefreshCw size={16}/> Check status</button></Message>;
  else if(profile.status==='suspended') body=<Message icon={<ShieldAlert size={34}/>} title="Your trainer account is paused"><p>Please contact PetMeta support to find out more.</p></Message>;
  else body=<Dashboard profile={profile} onProfile={setProfile}/>;
  const narrow=ready&&(!user||profile===null||(!!profile&&profile.status!=='approved'));
  return <Shell user={user} narrow={narrow}>{body}</Shell>;
}
