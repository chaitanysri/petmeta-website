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

/** Fine blades of grass: many thin, curved, tapered blades in several greens, light at the tips. `id` keeps gradient ids unique when the grass is drawn more than once. */
function Grass({id='trg',w=600,n=150,seed0=7}:{id?:string;w?:number;n?:number;seed0?:number}){
  const blades:string[]=[];const fills:string[]=[];
  let seed=seed0;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let i=0;i<n;i++){
    const x=(i/n)*(w+20)-10+rnd()*8,bw=1.6+rnd()*2.4,hgt=18+rnd()*(i%9===0?58:38),bend=(rnd()-.5)*26;
    blades.push(`M${x-bw} 84Q${x-bw+bend*.25} ${84-hgt*.55} ${x+bend} ${84-hgt}Q${x+bw+bend*.25} ${84-hgt*.5} ${x+bw} 84Z`);
    fills.push(['A','B','C'][Math.floor(rnd()*3)]);
  }
  return <svg viewBox={`0 0 ${w} 84`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}A`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1d5410"/><stop offset=".55" stopColor="#3f9a24"/><stop offset="1" stopColor="#9bd653"/></linearGradient>
      <linearGradient id={`${id}B`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#174a0d"/><stop offset=".6" stopColor="#2f7d1a"/><stop offset="1" stopColor="#6fbf3a"/></linearGradient>
      <linearGradient id={`${id}C`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#25640f"/><stop offset=".5" stopColor="#58b02c"/><stop offset="1" stopColor="#b5e06a"/></linearGradient>
    </defs>
    <rect x="0" y="80" width={w} height="4" fill="#1d5410"/>
    {blades.map((d,i)=><path key={i} d={d} fill={`url(#${id}${fills[i]})`}/>)}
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

/** Flowers scattered along the whole bottom edge, outside the animals' corner. `at` is the left edge in % of the screen width. */
const MEADOW:{n:string;at:number;h:number}[]=[
  {n:'lavender',at:.5,h:.5},{n:'cosmos',at:4.5,h:.3},{n:'aster-violet',at:8.5,h:.36},
  {n:'gypsophila',at:47,h:.32},{n:'aster-white',at:51,h:.4},{n:'lavender',at:56,h:.55},{n:'cosmos',at:61,h:.34},
  {n:'aster-violet',at:66,h:.42},{n:'lilac',at:71,h:.6},{n:'gypsophila',at:76,h:.3},{n:'aster-white',at:80,h:.44},
  {n:'cosmos',at:85,h:.34},{n:'lavender',at:89,h:.6},{n:'aster-violet',at:93,h:.38},{n:'aster-white',at:96.5,h:.5},
];

/** Grass and flowers along the whole bottom of the screen. Decorative only. */
export function Meadow(){
  return <div className="tr-meadow" aria-hidden="true">
    {MEADOW.map((f,i)=><span key={i} className="tr-fl" style={{left:`${f.at}%`,height:`calc(var(--h)*${f.h})`,animationDelay:`${-(i*1.7%6)}s`,animationDuration:`${5+(i%4)*.8}s`}}><Flower name={f.n}/></span>)}
    <div className="tr-meadow-grass"><Grass id="trm" w={1600} n={420} seed0={11}/></div>
  </div>;
}

type Bf={c:string;d:string;s:number;top:number;dur:number;delay:number;path:1|2|3};
const BUTTERFLIES:Bf[]=[
  {c:'#7a4fd6',d:'#cdb4ff',s:26,top:38,dur:26,delay:-4,path:1},
  {c:'#ffffff',d:'#d9e6ff',s:22,top:58,dur:32,delay:-18,path:2},
  {c:'#ff5fa2',d:'#ffc2dc',s:24,top:70,dur:29,delay:-9,path:3},
  {c:'#2f6fe0',d:'#a9c8ff',s:20,top:48,dur:36,delay:-24,path:1},
  {c:'#ffffff',d:'#ffd9ec',s:18,top:78,dur:24,delay:-13,path:2},
];

/** A few small butterflies drifting across the lower part of the screen. Decorative only, off when motion is reduced. */
export function Butterflies(){
  return <div className="tr-bfs" aria-hidden="true">
    {BUTTERFLIES.map((b,i)=><span key={i} className={`tr-bf tr-bf-p${b.path}`} style={{width:b.s,top:`${b.top}%`,animationDuration:`${b.dur}s`,animationDelay:`${b.delay}s`}}>
      <span className="tr-bf-bob" style={{animationDelay:`${-i*.37}s`}}>
        <svg viewBox="0 0 40 32" focusable="false">
          <g className="tr-bf-wings">
            <path d="M20 15C16 3 4 0 2 6c-2 7 6 12 18 10Z" fill={b.c}/><path d="M20 17C14 19 6 22 9 28c3 5 10 0 11-9Z" fill={b.d}/>
            <path d="M20 15C24 3 36 0 38 6c2 7-6 12-18 10Z" fill={b.c}/><path d="M20 17C26 19 34 22 31 28c-3 5-10 0-11-9Z" fill={b.d}/>
            <circle cx="9" cy="8" r="2" fill="#fff" opacity=".75"/><circle cx="31" cy="8" r="2" fill="#fff" opacity=".75"/>
          </g>
          <rect x="19" y="9" width="2" height="16" rx="1" fill="#2b1608"/>
          <path d="M19.6 9C18 5 16 4 15 4M20.4 9C22 5 24 4 25 4" stroke="#2b1608" strokeWidth=".8" fill="none"/>
        </svg>
      </span>
    </span>)}
  </div>;
}
