'use client';

import {useEffect, useRef, useState} from 'react';
import {ArrowRight, CalendarDays, X} from 'lucide-react';
import Link from 'next/link';
import PetZoneTiles from './PetZoneTiles';
import {useRouter} from 'next/navigation';
import catalogue from '@/lib/home-discovery.json';
import TrainingDetails, {TrainingRequests, trainingRequestKey} from './TrainingDetails';
import {readTrainingRequests} from '@/lib/training';
import {onAuthStateChanged} from 'firebase/auth';
import {auth} from '@/lib/firebase';
import {watchCustomerRequests} from '@/lib/trainer';
import tileWidths from '@/lib/shared-tile-images.json';

const species = ['Dog','Cat','Rabbit','Tortoise','Fish','Bird'];
/** Same artwork as the home page "Pets" tiles. */
function SpeciesImage({name}:{name:string}){
  const slot=('species/'+name.toLowerCase()) as keyof typeof tileWidths;
  const widths=tileWidths[slot];
  const path='/shared-images/'+slot;
  const srcSet=(format:string)=>widths.map(width=>path+'-'+width+'.'+format+' '+width+'w').join(', ');
  return <picture className="training-species-img"><source type="image/avif" srcSet={srcSet('avif')} sizes="(max-width: 640px) 30vw, 180px"/><img src={path+'-320.webp'} srcSet={srcSet('webp')} sizes="(max-width: 640px) 30vw, 180px" width={320} height={320} alt="" loading="lazy"/></picture>;
}
type Program = typeof catalogue.training[number];
export default function HomeDiscovery() {
  const router=useRouter();
  
  const [training,setTraining] = useState(false);
  const [trainingAnimal,setTrainingAnimal] = useState('Dog');
  const [program,setProgram] = useState<Program|null>(null);
  const [requests,setRequests] = useState(false);
  const [requestCount,setRequestCount] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(()=>{const select=(event:Event)=>{const name=(event as CustomEvent<string>).detail;if(species.includes(name))router.push(`/pets/${name.toLowerCase()}`);};window.addEventListener('pm-browse-animal',select);return()=>window.removeEventListener('pm-browse-animal',select);},[router]);
  useEffect(()=>{const open=(event:Event)=>{const selected=catalogue.training.find(item=>item.id===(event as CustomEvent<string>).detail);if(selected){setRequests(false);setProgram(selected);setTraining(true);}};window.addEventListener('pm-open-training',open);return()=>window.removeEventListener('pm-open-training',open);},[]);
  useEffect(() => {
    const node = dialog.current;
    if ((training) && !node?.open) node?.showModal();
    else if (!training && node?.open) node.close();
    if (node?.open) {node.scrollTop=0; node.querySelector<HTMLButtonElement>('button')?.focus();}
  },[training,program,requests]);

  useEffect(()=>{
    if(!training||requests)return;
    let stop=()=>{};
    const off=onAuthStateChanged(auth,user=>{
      stop();stop=()=>{};
      let legacy:{id:string}[]=[];
      try{legacy=readTrainingRequests(localStorage,trainingRequestKey());}catch{}
      setRequestCount(legacy.length);
      if(user)stop=watchCustomerRequests(user.uid,rows=>setRequestCount(rows.filter(row=>row.status!=='cancelled').length+legacy.filter(item=>!rows.some(row=>row.id===item.id)).length),()=>{});
    });
    return()=>{off();stop();};
  },[training,requests,program]);

  const programsForAnimal=catalogue.training.filter(item=>item.species===trainingAnimal);

  function close() {setTraining(false); setProgram(null); setRequests(false);}

  useEffect(()=>{
    const openTraining=()=>{
      if(new URLSearchParams(window.location.search).get('open')==='training'){
        setProgram(null);setRequests(false);setTraining(true);
      }
    };
    openTraining();
    window.addEventListener('popstate',openTraining);
    return()=>window.removeEventListener('popstate',openTraining);
  },[]);
  return <div className="home-discovery">
    <section className="discovery-section" id="pet-zone" aria-labelledby="pet-zone-title">
      <div className="discovery-heading"><div><span>EVERY LITTLE NEED, IN ONE PLACE</span><h2 id="pet-zone-title">Pet <b>Zone</b></h2><p>Explore our wide range of pet care services</p></div><Link href="/pet-zone" aria-label="Browse all Pet Zone services">Explore services <ArrowRight size={19}/></Link></div>
      <div id="pet-zone-services"><PetZoneTiles group="petzone" onTraining={()=>{setProgram(null);setRequests(false);setTraining(true);}}/></div>
    </section>
    <section className="discovery-section" id="pets-discovery" aria-labelledby="pets-discovery-title">
      <div className="discovery-heading"><div><span>FIND YOUR KIND OF COMPANY</span><h2 id="pets-discovery-title">Pe<b>ts</b></h2></div><Link href="/pets" aria-label="See all pet categories">See all <ArrowRight size={19}/></Link></div>
      <PetZoneTiles group="species"/>
    </section>

    <dialog className={`discovery-dialog${training?' discovery-training-screen':''}`} ref={dialog} onClose={close} onClick={event=>{if(event.target===event.currentTarget){const rect=event.currentTarget.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)close();}}} aria-label="Pet Training">
      <button type="button" className="discovery-dialog-close" aria-label="Close details" onClick={close}><X size={22}/></button>

      {training&&!program&&!requests&&<div className="discovery-training">
        <nav className="training-crumbs" aria-label="Breadcrumb"><button type="button" onClick={close}>Home</button><span>›</span><button type="button" onClick={close}>Pet Zone</button><span>›</span><b aria-current="page">Pet Training</b></nav>
        <div className="training-hero"><div><span className="discovery-eyebrow">HAPPIER PETS. BETTER BONDS.</span><h2>Pet Training</h2><p>Explore positive training and enrichment routines for every pet.</p></div><div className="training-hero-actions"><button type="button" className="training-requests-btn" onClick={()=>setRequests(true)}><CalendarDays size={18}/> My training requests{requestCount>0&&<em aria-label={`${requestCount} saved`}>{requestCount}</em>}</button><a className="training-trainer-link" href="/trainer">Are you a trainer? Sign in</a></div></div>
        <div className="discovery-training-tabs" role="group" aria-label="Choose training animal">{species.map(name=><button type="button" key={name} aria-pressed={trainingAnimal===name} onClick={()=>setTrainingAnimal(name)}><SpeciesImage name={name}/>{name}</button>)}</div>
        <div className="training-section-head"><h3>Training programs for {trainingAnimal}</h3><p className="discovery-sample">{programsForAnimal.length} positive, reward-based programs</p></div>
        <div className="discovery-program-grid">{programsForAnimal.map(item=><article key={item.id}><button type="button" className="training-program-photo" aria-label={`View ${item.name} details`} onClick={()=>setProgram(item)}><img src={item.image} alt={`${item.species}: ${item.name}`} loading="lazy" width="400" height="400"/><span className="training-chip">{item.weeks} weeks</span></button><div className="training-program-body"><h4>{item.name}</h4><p>{item.species} training program</p><div className="training-program-price"><b>₹{item.price.toLocaleString('en-IN')}</b><small>per program</small></div><button type="button" className="discovery-primary" onClick={()=>setProgram(item)}>View details <ArrowRight size={16}/></button></div></article>)}</div>
      </div>}
      {training&&program&&<TrainingDetails key={program.id} program={program} onBack={()=>setProgram(null)} onRequests={()=>{setProgram(null);setRequests(true);}} onViewCart={()=>{close();requestAnimationFrame(()=>window.dispatchEvent(new Event('pm-open-cart')));}}/>}
      {training&&requests&&!program&&<TrainingRequests onBack={()=>setRequests(false)} onProgram={id=>{setRequests(false);setProgram(catalogue.training.find(item=>item.id===id)||null);}}/>}
    </dialog>
  </div>;
}
