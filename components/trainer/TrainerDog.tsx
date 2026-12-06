'use client';
import {useState} from 'react';

/** Realistic golden retriever (the same photo as the Pet Zone hero). Breathes gently; click or tap and it hops and barks. */
export function TrainerDog({className=''}:{className?:string}){
  const [bark,setBark]=useState(0);
  return <button type="button" className={`tr-dog ${className}`.trim()} aria-label="Say hello to the PetMeta dog" onClick={()=>setBark(n=>n+1)}>
    <span key={'b'+bark} className={bark?'tr-dog-bubble is-on':'tr-dog-bubble'} aria-hidden="true">Woof!</span>
    <span key={'d'+bark} className={bark?'tr-dog-body is-barking':'tr-dog-body'}>
      <img src="/pet-hero/md/dog.webp" alt="" width={760} height={1140} loading="lazy" decoding="async" draggable={false}/>
    </span>
    <span className="tr-dog-shadow" aria-hidden="true"/>
  </button>;
}

/** Soft paw prints that walk across the bottom of the page. Decorative only, off when motion is reduced. */
export function PawTrail(){
  return <div className="tr-paws" aria-hidden="true">
    {Array.from({length:7},(_,i)=><svg key={i} viewBox="0 0 32 32" style={{['--i' as string]:i}}>
      <ellipse cx="16" cy="21" rx="7.5" ry="6.2"/><ellipse cx="6.5" cy="13" rx="3.1" ry="4"/><ellipse cx="13" cy="7.5" rx="3.1" ry="4.2"/><ellipse cx="19.5" cy="7.5" rx="3.1" ry="4.2"/><ellipse cx="25.5" cy="13" rx="3.1" ry="4"/>
    </svg>)}
  </div>;
}
