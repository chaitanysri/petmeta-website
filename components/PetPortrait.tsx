'use client';

import {useState} from 'react';
import shared from '@/lib/shared-breed-images.json';

const formats:Record<string,number[]> = shared;
const portraitsWithBlurredEdges = new Set([
  '/discovery/cat/1.webp',
  '/discovery/cat/2.webp',
  '/discovery/cat/3.webp',
]);
export default function PetPortrait({pet,loading='lazy'}:{
  pet:{id:string;name:string;image:string};loading?:'eager'|'lazy';
}){
  const [failed,setFailed] = useState(false);
  const widths = formats[pet.id];
  const sizes = '(max-width: 640px) 90vw, (max-width: 1280px) 40vw, 560px';
  const srcSet = (format:string)=>widths.map(width=>'/shared-images/breeds/'+pet.id+'-'+width+'.'+format+' '+width+'w').join(', ');
  if(failed||(!widths&&!pet.image))return <span className="pet-portrait-skeleton" role="img" aria-label={pet.name+' portrait unavailable'}/>;
  return <picture className={!widths && portraitsWithBlurredEdges.has(pet.image) ? 'pet-portrait-trim-edges' : undefined}>
    {widths&&<source type="image/avif" sizes={sizes} srcSet={srcSet('avif')}/>}
    <img src={widths?'/shared-images/breeds/'+pet.id+'-480.webp':pet.image} srcSet={widths?srcSet('webp'):undefined} sizes={widths?sizes:undefined} alt={pet.name+' profile portrait'} loading={loading} onError={()=>setFailed(true)}/>
  </picture>;
}
