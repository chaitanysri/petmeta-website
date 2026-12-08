'use client';

import {useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowRight,ClipboardCheck,Heart,Home,MessagesSquare,PawPrint,Plus,ShoppingBag} from 'lucide-react';
import type {ProductDetailItem} from './ProductDetails';

type Item=ProductDetailItem;
type Props={
  items:Item[];
  saved:string[];
  loading:boolean;
  cartCount:number;
  onOpen:(item:Item)=>void;
  onToggleSave:(id:string)=>void;
  onSell:()=>void;
  onCart:()=>void;
};

const SPECIES=['All','Dog','Cat','Rabbit','Tortoise'] as const;
type Species=(typeof SPECIES)[number];
const STEPS=[
  {icon:MessagesSquare,title:'Say hello to the caregiver',text:'Open a pet’s profile and email the person looking after them. Ask about temperament, habits and care history.'},
  {icon:Home,title:'Meet before you decide',text:'Visit in person and see how the pet behaves around you and your home. Adoption details are agreed directly with the caregiver.'},
  {icon:ClipboardCheck,title:'Get ready for week one',text:'Arrange food, bowls, a carrier or leash, identification and a vet visit. Keep the first few days calm.'},
] as const;
const BREEDS=[
  {name:'Dogs',href:'/pets/dog',img:'/pet-hero/thumb/dog.webp'},
  {name:'Cats',href:'/pets/cat',img:'/pet-hero/thumb/cat.webp'},
  {name:'Rabbits',href:'/pets/rabbit',img:'/pet-hero/thumb/rabbit.webp'},
  {name:'Tortoises',href:'/pets/tortoise',img:'/pet-hero/thumb/tortoise.webp'},
] as const;

export const cleanName=(name:string)=>name.replace(/^meet\s+/i,'');
export const badge=(i:Item)=>i.published?'Seller listing':i.local?'Your draft':'Example profile';

/** Fills the frame. Wide and square photos are cropped to the subject; tall photos are shown whole over a blurred copy. */
export function PetPhoto({src,alt}:{src?:string;alt:string}){
  const img=useRef<HTMLImageElement>(null);
  const [tall,setTall]=useState(false);
  const check=(el:HTMLImageElement|null)=>{if(el&&el.naturalWidth&&el.naturalHeight)setTall(el.naturalWidth/el.naturalHeight<0.8);};
  useEffect(()=>{check(img.current);},[src]);
  if(!src)return <span className="ad-photo-empty"><PawPrint size={44} aria-hidden="true"/></span>;
  return <>
    {tall&&<img className="ad-photo-bg" src={src} alt="" aria-hidden="true" loading="lazy"/>}
    <img ref={img} className={`ad-photo-fg${tall?' is-tall':''}`} src={src} alt={alt} loading="lazy" onLoad={e=>check(e.currentTarget)}/>
  </>;
}

export default function AdoptionView({items,saved,loading,cartCount,onOpen,onToggleSave,onSell,onCart}:Props){
  const [species,setSpecies]=useState<Species>('All');
  const [savedOnly,setSavedOnly]=useState(false);
  const counts=useMemo(()=>Object.fromEntries(SPECIES.map(s=>[s,s==='All'?items.length:items.filter(i=>i.species===s).length])) as Record<Species,number>,[items]);
  const chips=SPECIES.filter(s=>s==='All'||counts[s]>0);
  const showChips=chips.length>2;
  const savedCount=items.filter(i=>saved.includes(i.id)).length;
  const shown=items.filter(i=>(species==='All'||i.species===species)&&(!savedOnly||saved.includes(i.id)));
  const clear=()=>{setSpecies('All');setSavedOnly(false);};

  return <div className="ad">
    <header className="ad-head">
      <div className="ad-head-copy">
        
        <nav className="ad-crumbs" aria-label="Breadcrumb"><Link href="/home">Home</Link><span aria-hidden="true">›</span><span aria-current="page">Adoption</span></nav>
        <h1 className="ad-title">Find a friend.<br/>Give them a home.</h1>
        <p className="ad-lede">Meet pets looking for a family. Message their caregiver, visit in person and decide when it feels right.</p>
      </div>
      <div className="ad-head-actions">
        <button type="button" className="ad-btn ad-btn-primary" onClick={onSell}><Plus size={17} aria-hidden="true"/> Rehome a pet</button>
        <button type="button" className="ad-btn ad-btn-quiet" onClick={onCart}><ShoppingBag size={17} aria-hidden="true"/> Cart <b>{cartCount}</b></button>
      </div>
    </header>

    <div className="ad-filters">
      <div className="ad-chips" role="group" aria-label="Filter pets by species">
        {showChips?chips.map(s=><button key={s} type="button" aria-pressed={species===s} className={species===s?'is-on':''} onClick={()=>setSpecies(s)}>{s}<small>{counts[s]}</small></button>)
          :<p className="ad-count">{items.length} {items.length===1?'pet':'pets'} looking for a home</p>}
      </div>
      <button type="button" className={`ad-saved${savedOnly?' is-on':''}`} aria-pressed={savedOnly} onClick={()=>setSavedOnly(v=>!v)}><Heart size={16} fill={savedOnly?'currentColor':'none'} aria-hidden="true"/> Saved <b>{savedCount}</b></button>
    </div>

    {loading&&<p className="ad-loading" role="status">Checking for new listings…</p>}

    {shown.length>0||!savedOnly&&species==='All'?<ul className="ad-grid" aria-label="Pets for adoption">
      {shown.map(i=>{
        const isSaved=saved.includes(i.id),name=cleanName(i.name);
        return <li key={i.id}><article className={`ad-card ad-${i.species.toLowerCase()}`}>
          <div className="ad-arch">
            <button type="button" className="ad-photo" aria-label={`View ${name}`} onClick={()=>onOpen(i)}><PetPhoto src={i.image} alt={`${name}, ${i.species.toLowerCase()}`}/></button>
            <button type="button" className="ad-heart" aria-label={isSaved?`Remove ${name} from saved`:`Save ${name}`} aria-pressed={isSaved} onClick={()=>onToggleSave(i.id)}><Heart size={18} fill={isSaved?'currentColor':'none'} aria-hidden="true"/></button>
            <span className="ad-badge">{badge(i)}</span>
          </div>
          <div className="ad-body">
            <p className="ad-species">{i.species}{i.breed?`, ${i.breed.toLowerCase()}`:''}</p>
            <h2 className="ad-name">{name}</h2>
            <p className="ad-where">{[i.age,i.city].filter(Boolean).join(' · ')}</p>
            <button type="button" className="ad-meet" onClick={()=>onOpen(i)}>Meet {name}</button>
          </div>
        </article></li>;
      })}
      {!savedOnly&&species==='All'&&<li><div className="ad-card ad-list-card">
        <span className="ad-list-icon" aria-hidden="true"><PawPrint size={30}/></span>
        <h2>Know a pet who needs a home?</h2>
        <p>Add a real photo and a few details. Adopters can email you straight from the listing.</p>
        <button type="button" className="ad-btn ad-btn-primary" onClick={onSell}><Plus size={17} aria-hidden="true"/> Rehome a pet</button>
      </div></li>}
    </ul>:<div className="ad-empty">
      <PawPrint size={38} aria-hidden="true"/>
      <h2>{savedOnly?'No saved pets yet':`No ${species.toLowerCase()}s are listed right now`}</h2>
      <p>{savedOnly?'Tap the heart on a pet’s card to keep them here.':'Try another species, or list a pet that needs a new home.'}</p>
      <div className="ad-empty-actions">
        <button type="button" className="ad-btn ad-btn-quiet" onClick={clear}>Show all pets</button>
        <button type="button" className="ad-btn ad-btn-primary" onClick={onSell}><Plus size={17} aria-hidden="true"/> Rehome a pet</button>
      </div>
    </div>}

    <section className="ad-explore" aria-labelledby="ad-explore-title">
      <div className="ad-explore-copy">
        <h2 id="ad-explore-title">Not ready to meet someone yet?</h2>
        <p>Learn what each kind of pet needs before you decide.</p>
      </div>
      <ul>
        {BREEDS.map(b=><li key={b.href}><Link href={b.href}><img src={b.img} alt="" loading="lazy"/><span>{b.name}</span><ArrowRight size={16} aria-hidden="true"/></Link></li>)}
      </ul>
    </section>

    <section className="ad-how" aria-labelledby="ad-how-title">
      <h2 id="ad-how-title">How adopting works</h2>
      <ol>
        {STEPS.map((s,n)=><li key={s.title}><span className="ad-step-no" aria-hidden="true">{n+1}</span><div><h3><s.icon size={18} aria-hidden="true"/> {s.title}</h3><p>{s.text}</p></div></li>)}
      </ol>
      <details className="ad-faq">
        <summary>How do listings and enquiries work?</summary>
        <p>A caregiver lists a pet with a real photo and accurate details, then signs in to publish. Visitors open the listing and email the caregiver. Availability and arrangements are confirmed directly with them.</p>
      </details>
    </section>
  </div>;
}
