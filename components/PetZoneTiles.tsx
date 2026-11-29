'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import tileWidths from '@/lib/shared-tile-images.json';

const services = [
  ['Food','food','/food'],
  ['Accessories','accessories','/accessories'],
  ['Grooming','grooming','/grooming'],
  ['Hospitals','hospitals','/vet'],
  ['Training','training','/home?open=training#pet-zone'],
  ['Adoption','adoption','/pets/adoption'],
  ['Acquire','acquire','/pets/acquire'],
  ['Love Meet','love-meet','/pet-zone/love-meet'],
  ['More','more','/pet-zone'],
] as const;
const species = [
  ['Dog','dog'],['Cat','cat'],['Bird','bird'],['Fish','fish'],['Rabbit','rabbit'],['Tortoise','tortoise'],
] as const;
const sizes = '(max-width: 640px) 30vw, (max-width: 1050px) 18vw, 140px';

export default function PetZoneTiles({group,full=false,onTraining}:{group:'petzone'|'species';full?:boolean;onTraining?:()=>void}){
  const [labels,setLabels] = useState<Record<string,string>>({});
  useEffect(()=>{
    let active=true;
    let unsubscribe:undefined|(()=>void);
    void import('@/lib/business/language').then(module=>{
      if(!active)return;
      const update=()=>setLabels(Object.fromEntries([...services,...species].map(([label])=>[label,module.translate(label)])));
      update();
      unsubscribe=module.subscribeLanguage(update);
    });
    return()=>{active=false;unsubscribe?.();};
  },[]);
  const entries = group==='species'
    ? species.map(([label,id])=>[label,id,'/pets/'+id] as const)
    : full ? services.slice(0,-1) : services;
  return <div className="pm-app-tile-grid" aria-label={group==='species'?'Pet categories':'Pet Zone services'}>
    {entries.map(([label,id,href])=>{
      const slot = (group+'/'+id) as keyof typeof tileWidths;
      const widths = tileWidths[slot];
      const path = '/shared-images/'+slot;
      const srcSet = (format:string)=>widths.map(width=>path+'-'+width+'.'+format+' '+width+'w').join(', ');
      const text = labels[label]||label;
      const TileLink=id==='training'?'a':Link;
      return <TileLink className="pm-app-tile" key={id} href={href} onClick={id==='training'&&onTraining?event=>{event.preventDefault();onTraining();}:undefined}>
        <picture><source type="image/avif" srcSet={srcSet('avif')} sizes={sizes}/>
          <img src={path+'-320.webp'} srcSet={srcSet('webp')} sizes={sizes} width={320} height={320} alt={text} loading="lazy"/>
        </picture>
        <span aria-hidden="true">{text}</span>
      </TileLink>;
    })}
  </div>;
}
