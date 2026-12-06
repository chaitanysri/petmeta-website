'use client';
import {useState} from 'react';

type Pal={key:string;src:string;w:number;h:number;say:string;label:string};
/** Realistic cut-outs: cat and dog are in public/trainer; rabbit and tortoise are the Pet Zone hero photos. */
const PALS:Pal[]=[
  {key:'cat',src:'/trainer/cat-bouquet.webp',w:464,h:541,say:'Meow!',label:'Say hello to the cat with the bouquet'},
  {key:'dog',src:'/trainer/dog-lily.webp',w:497,h:800,say:'Woof!',label:'Say hello to the PetMeta dog'},
  {key:'rabbit',src:'/pet-hero/md/rabbit.webp',w:760,h:1140,say:'Boing!',label:'Say hello to the rabbit'},
  {key:'tortoise',src:'/pet-hero/md/tortoise.webp',w:760,h:760,say:'Hi, slowly!',label:'Say hello to the tortoise'},
];

function Pet({pal,className=''}:{pal:Pal;className?:string}){
  const [n,setN]=useState(0);
  return <button type="button" className={`tr-dog tr-pet tr-pet-${pal.key} ${className}`.trim()} aria-label={pal.label} onClick={()=>setN(c=>c+1)}>
    <span key={'b'+n} className={n?'tr-dog-bubble is-on':'tr-dog-bubble'} aria-hidden="true">{pal.say}</span>
    <span key={'d'+n} className={n?'tr-dog-body is-barking':'tr-dog-body'}>
      <img src={pal.src} alt="" width={pal.w} height={pal.h} loading="lazy" decoding="async" draggable={false}/>
    </span>
    <span className="tr-dog-shadow" aria-hidden="true"/>
  </button>;
}

/** The dog with the lily-of-the-valley bouquet on its own. Click or tap and it hops and barks. */
export function TrainerDog({className=''}:{className?:string}){
  return <Pet pal={PALS[1]} className={className}/>;
}

/** Realistic flower sprites (public/trainer): violet and white asters, lavender and lilac. */
function Flower({name}:{name:string}){
  return <img src={`/trainer/${name}.webp`} alt="" loading="lazy" decoding="async" draggable={false}/>;
}

/** Fine blades of grass: many thin, curved, tapered blades in several greens, light at the tips. */
function Grass(){
  const blades:string[]=[];const fills:string[]=[];
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let i=0;i<150;i++){
    const x=(i/150)*620-10+rnd()*8,w=1.6+rnd()*2.4,hgt=18+rnd()*(i%9===0?58:38),bend=(rnd()-.5)*26;
    blades.push(`M${x-w} 84Q${x-w+bend*.25} ${84-hgt*.55} ${x+bend} ${84-hgt}Q${x+w+bend*.25} ${84-hgt*.5} ${x+w} 84Z`);
    fills.push(['url(#trgA)','url(#trgB)','url(#trgC)'][Math.floor(rnd()*3)]);
  }
  return <svg viewBox="0 0 600 84" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="trgA" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1d5410"/><stop offset=".55" stopColor="#3f9a24"/><stop offset="1" stopColor="#9bd653"/></linearGradient>
      <linearGradient id="trgB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#174a0d"/><stop offset=".6" stopColor="#2f7d1a"/><stop offset="1" stopColor="#6fbf3a"/></linearGradient>
      <linearGradient id="trgC" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#25640f"/><stop offset=".5" stopColor="#58b02c"/><stop offset="1" stopColor="#b5e06a"/></linearGradient>
    </defs>
    <rect x="0" y="80" width="600" height="4" fill="#1d5410"/>
    {blades.map((d,i)=><path key={i} d={d} fill={fills[i]}/>)}
  </svg>;
}

type Fl={n:string;side:'left'|'right';at:string;h:number;z:number};
/** Flower beds: tall ones stand behind the animals, short ones in front of their paws (just behind the grass). */
const FLORA:Fl[]=[
  {n:'aster-violet',side:'left',at:'-9%',h:.92,z:0},
  {n:'lilac',side:'left',at:'17%',h:.86,z:0},
  {n:'cosmos',side:'left',at:'49%',h:.84,z:0},
  {n:'aster-white',side:'right',at:'-9%',h:.96,z:0},
  {n:'gypsophila',side:'right',at:'14%',h:.78,z:0},
  {n:'lavender',side:'left',at:'-9%',h:.56,z:2},
  {n:'cosmos',side:'left',at:'9%',h:.36,z:2},
  {n:'gypsophila',side:'left',at:'30%',h:.3,z:2},
  {n:'aster-violet',side:'left',at:'43%',h:.3,z:2},
  {n:'aster-white',side:'left',at:'58%',h:.32,z:2},
  {n:'cosmos',side:'right',at:'-3%',h:.3,z:2},
  {n:'lavender',side:'right',at:'-9%',h:.56,z:2},
];

/** The scene under the benefits list: cat and dog with their bouquets, a rabbit and a tortoise in a garden of asters, lavender and lilac. */
export function TrainerGarden(){
  return <div className="tr-garden">
    <div className="tr-flora" aria-hidden="true">
      {FLORA.map((f,i)=><span key={i} className="tr-fl" style={{[f.side]:f.at,height:`calc(var(--h)*${f.h})`,zIndex:f.z,animationDelay:`${-(i*1.3%6)}s`,animationDuration:`${5+(i%4)*.8}s`}}><Flower name={f.n}/></span>)}
    </div>
    <div className="tr-pals">
      <Pet pal={PALS[0]}/>
      <Pet pal={PALS[1]}/>
      <Pet pal={PALS[2]}/>
      <Pet pal={PALS[3]}/>
    </div>
    <div className="tr-grass" aria-hidden="true"><Grass/></div>
  </div>;
}

/** Soft paw prints that walk across the bottom of the page. Decorative only, off when motion is reduced. */
export function PawTrail(){
  return <div className="tr-paws" aria-hidden="true">
    {Array.from({length:7},(_,i)=><svg key={i} viewBox="0 0 32 32" style={{['--i' as string]:i}}>
      <ellipse cx="16" cy="21" rx="7.5" ry="6.2"/><ellipse cx="6.5" cy="13" rx="3.1" ry="4"/><ellipse cx="13" cy="7.5" rx="3.1" ry="4.2"/><ellipse cx="19.5" cy="7.5" rx="3.1" ry="4.2"/><ellipse cx="25.5" cy="13" rx="3.1" ry="4"/>
    </svg>)}
  </div>;
}
