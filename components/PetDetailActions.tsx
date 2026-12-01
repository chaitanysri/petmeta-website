'use client';

import {useEffect,useRef,useState} from 'react';
import {Heart,Maximize2,X} from 'lucide-react';
import PetPortrait from './PetPortrait';

export function PetSave({id}:{id:string}){
  const [saved,setSaved]=useState(false);
  useEffect(()=>{
    const sync=()=>{
      try{
        const ids=JSON.parse(localStorage.getItem('pm-market-saved')||'[]');
        setSaved(Array.isArray(ids)&&ids.includes(id));
      }catch{}
    };
    sync();
    window.addEventListener('pm-store-change',sync);
    return()=>window.removeEventListener('pm-store-change',sync);
  },[id]);

  function toggleSave(){
    try{
      const ids=JSON.parse(localStorage.getItem('pm-market-saved')||'[]');
      const current:string[]=Array.isArray(ids)?ids:[];
      const selected=current.includes(id);
      // Fixed: the old callback shadowed `id` (`id=>id!==id`), so un-saving wiped the whole list.
      const next=selected?current.filter(savedId=>savedId!==id):[...current,id];
      localStorage.setItem('pm-market-saved',JSON.stringify(next));
      setSaved(!selected);
      window.dispatchEvent(new Event('pm-store-change'));
    }catch{}
  }

  return <button type="button" className="pdp-save" onClick={toggleSave} aria-pressed={saved}>
    <Heart size={20} fill={saved?'currentColor':'none'} aria-hidden="true"/>
    {saved?'Saved to wishlist':'Add to wishlist'}
  </button>;
}

export function PetZoom({pet}:{pet:{id:string;name:string;image:string}}){
  const zoom=useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="pdp-zoom" onClick={()=>zoom.current?.showModal()} aria-label={`Enlarge photo of ${pet.name}`}><Maximize2 size={20}/></button>
    <dialog ref={zoom} className="pdp-lightbox" aria-label={`Enlarged photo of ${pet.name}`} onClick={event=>{if(event.target===event.currentTarget)zoom.current?.close();}}>
      <button type="button" onClick={()=>zoom.current?.close()} aria-label="Close enlarged photo"><X/></button>
      <PetPortrait pet={pet}/>
    </dialog>
  </>;
}
