'use client';

import {useEffect, useRef, useState} from 'react';
import {ArrowRight, CalendarDays, X} from 'lucide-react';
import Link from 'next/link';
import PetZoneTiles from './PetZoneTiles';
import {useRouter} from 'next/navigation';
import CategoryIcon from './CategoryIcon';
import catalogue from '@/lib/home-discovery.json';
import TrainingDetails, {TrainingRequests} from './TrainingDetails';

const species = ['Dog','Cat','Rabbit','Tortoise','Fish','Bird'];
type Program = typeof catalogue.training[number];
export default function HomeDiscovery() {
  const router=useRouter();
  
  const [training,setTraining] = useState(false);
  const [trainingAnimal,setTrainingAnimal] = useState('Dog');
  const [program,setProgram] = useState<Program|null>(null);
  const [requests,setRequests] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(()=>{const select=(event:Event)=>{const name=(event as CustomEvent<string>).detail;if(species.includes(name))router.push(`/pets/${name.toLowerCase()}`);};window.addEventListener('pm-browse-animal',select);return()=>window.removeEventListener('pm-browse-animal',select);},[router]);
  useEffect(()=>{const open=(event:Event)=>{const selected=catalogue.training.find(item=>item.id===(event as CustomEvent<string>).detail);if(selected){setRequests(false);setProgram(selected);setTraining(true);}};window.addEventListener('pm-open-training',open);return()=>window.removeEventListener('pm-open-training',open);},[]);
  useEffect(() => {
    const node = dialog.current;
    if ((training) && !node?.open) node?.showModal();
    else if (!training && node?.open) node.close();
    if (node?.open) {node.scrollTop=0; node.querySelector<HTMLButtonElement>('button')?.focus();}
  },[training,program,requests]);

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

      {training&&!program&&!requests&&<div className="discovery-training"><span className="discovery-eyebrow">HAPPIER PETS. BETTER BONDS.</span><div className="training-list-heading"><h2>Pet Training</h2><button onClick={()=>setRequests(true)}><CalendarDays size={17}/> My training requests</button></div><p>Explore positive training and enrichment routines for every pet.</p><div className="discovery-training-tabs" aria-label="Choose training animal">{species.map((name,index)=><button type="button" key={name} aria-pressed={trainingAnimal===name} onClick={()=>setTrainingAnimal(name)}><CategoryIcon index={index} animal/>{name}</button>)}</div><h3>Training programs for {trainingAnimal}</h3><p className="discovery-sample">Sample programs · Trainer availability is not connected</p><div className="discovery-program-grid">{catalogue.training.filter(item=>item.species===trainingAnimal).map(item=><article key={item.id}><button className="training-program-photo" aria-label={`View ${item.name} details`} onClick={()=>setProgram(item)}><img src={item.image} alt={`${item.species}: ${item.name}`} loading="lazy" width="400" height="300"/></button><div><h4>{item.name}</h4><p>{item.weeks} weeks · Sample program</p><b>₹{item.price.toLocaleString('en-IN')}</b><button className="discovery-primary" onClick={()=>setProgram(item)}>View details <ArrowRight size={16}/></button></div></article>)}</div></div>}
      {training&&program&&<TrainingDetails key={program.id} program={program} onBack={()=>setProgram(null)} onViewCart={()=>{close();requestAnimationFrame(()=>window.dispatchEvent(new Event('pm-open-cart')));}}/>}
      {training&&requests&&!program&&<TrainingRequests onBack={()=>setRequests(false)} onProgram={id=>{setRequests(false);setProgram(catalogue.training.find(item=>item.id===id)||null);}}/>}
    </dialog>
  </div>;
}
