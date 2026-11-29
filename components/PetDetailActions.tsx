'use client';

import {useEffect,useRef,useState} from 'react';
import {Heart,Maximize2,X} from 'lucide-react';
import PetPortrait from './PetPortrait';

export function PetSave({id}:{id:string}){
  const [saved,setSaved]=useState(false);
  useEffect(()=>{
    try{
      const ids=JSON.parse(localStorage.getItem('pm-market-saved')||'[]');
      setSaved(Array.isArray(ids)&&ids.includes(id));
    }catch{}
  },[id]);
  function toggleSave(){
    try{
      const ids=JSON.parse(localStorage.getItem('pm-market-saved')||'[]');
      const current=Array.isArray(ids)?ids:[];
      const selected=current.includes(id);
      const next=selected?current.filter(id=>id!==id):[...current,id];
      localStorage.setItem('pm-market-saved',JSON.stringify(next));
      setSaved(!selected);
      window.dispatchEvent(new Event('pm-store-change'));
    }catch{}
  }

  return <button type="button" onClick={toggleSave} aria-pressed={saved}><Heart size={20} fill={saved?'#ff9b25':'none'}/>{saved?'Saved to Wishlist':'Add to Wishlist'}</button>;
}

export function PetZoom({pet}:{pet:{id:string;name:string;image:string}}){
  const zoom=useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="pet-reference-expand" onClick={()=>zoom.current?.showModal()} aria-label="Enlarge pet photo"><Maximize2 size={21}/></button>
    <dialog ref={zoom} className="pet-reference-lightbox" aria-label="Expanded pet photo" onClick={event=>{if(event.target===event.currentTarget)zoom.current?.close();}}>
      <button type="button" onClick={()=>zoom.current?.close()} aria-label="Close enlarged image"><X/></button>
      <PetPortrait pet={pet}/>
    </dialog>
  </>;
}
