'use client';
import {useState} from 'react';

/** Friendly sitting dog. Wags its tail, blinks and pants on its own; click or tap it and it barks. */
export function TrainerDog({className=''}:{className?:string}){
  const [bark,setBark]=useState(0);
  return <button type="button" className={`tr-dog ${className}`.trim()} aria-label="Say hello to the PetMeta dog" onClick={()=>setBark(n=>n+1)}>
    <span key={bark} className={bark?'tr-dog-bubble is-on':'tr-dog-bubble'} aria-hidden="true">Woof!</span>
    <svg viewBox="0 0 240 230" role="img" aria-hidden="true" className={bark?'tr-dog-svg is-barking':'tr-dog-svg'} key={'d'+bark}>
      <ellipse cx="120" cy="214" rx="76" ry="9" fill="rgba(59,20,5,.16)"/>
      <g className="tr-dog-tail"><path d="M172 176 C204 172 218 146 212 114" fill="none" stroke="#c97a2c" strokeWidth="17" strokeLinecap="round"/></g>
      <ellipse cx="120" cy="164" rx="58" ry="50" fill="#d98a35"/>
      <ellipse cx="120" cy="174" rx="33" ry="38" fill="#ffe9bd"/>
      <rect x="94" y="184" width="19" height="28" rx="9.5" fill="#d98a35"/><rect x="127" y="184" width="19" height="28" rx="9.5" fill="#d98a35"/>
      <ellipse cx="103.5" cy="210" rx="14" ry="7.5" fill="#ffe9bd"/><ellipse cx="136.5" cy="210" rx="14" ry="7.5" fill="#ffe9bd"/>
      <g className="tr-dog-head">
        <path d="M86 118 Q120 138 154 118 L146 140 Q120 156 94 140 Z" fill="#ff6a00"/>
        <circle cx="120" cy="137" r="5" fill="#ffd23f"/>
        <g className="tr-dog-ear-l"><ellipse cx="76" cy="86" rx="17" ry="36" transform="rotate(14 76 86)" fill="#8f4c17"/></g>
        <g className="tr-dog-ear-r"><ellipse cx="164" cy="86" rx="17" ry="36" transform="rotate(-14 164 86)" fill="#8f4c17"/></g>
        <circle cx="120" cy="88" r="47" fill="#d98a35"/>
        <path d="M120 44 C108 54 108 74 120 84 C132 74 132 54 120 44Z" fill="#ffe9bd" opacity=".9"/>
        <ellipse cx="120" cy="108" rx="28" ry="21" fill="#ffe9bd"/>
        <g className="tr-dog-eyes"><circle cx="100" cy="80" r="6.5" fill="#2b1608"/><circle cx="140" cy="80" r="6.5" fill="#2b1608"/><circle cx="102" cy="78" r="2.2" fill="#fff"/><circle cx="142" cy="78" r="2.2" fill="#fff"/></g>
        <path d="M91 66 Q100 60 109 65 M131 65 Q140 60 149 66" fill="none" stroke="#8f4c17" strokeWidth="3.5" strokeLinecap="round"/>
        <ellipse cx="120" cy="98" rx="10" ry="7" fill="#2b1608"/><ellipse cx="117" cy="96" rx="3" ry="1.8" fill="#6a3512"/>
        <path d="M120 105 V111 M120 111 Q110 120 101 112 M120 111 Q130 120 139 112" fill="none" stroke="#2b1608" strokeWidth="3" strokeLinecap="round"/>
        <g className="tr-dog-tongue"><path d="M113 116 Q120 136 127 116 Z" fill="#ff6f7d"/><path d="M120 117 V125" stroke="#e24b5c" strokeWidth="1.8" strokeLinecap="round"/></g>
        <circle cx="92" cy="100" r="5" fill="#ff9a62" opacity=".45"/><circle cx="148" cy="100" r="5" fill="#ff9a62" opacity=".45"/>
      </g>
    </svg>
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
