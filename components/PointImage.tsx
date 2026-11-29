'use client';
import {useState} from 'react';

export default function PointImage({name,alt='',className,width,height,eager=true}:{name:string;alt?:string;className?:string;width:number;height:number;eager?:boolean}){
  const [failed,setFailed]=useState<string>();
  if(failed===name) return <span className={[className,'pm-category-image-placeholder'].filter(Boolean).join(' ')} style={{aspectRatio:width+'/'+height}} role={alt?'img':undefined} aria-label={alt?alt+' unavailable':undefined} aria-hidden={alt?undefined:true}/>;
  return <img className={className} src={'/category-photos/'+name+'.webp'} alt={alt} width={width} height={height} loading={eager?'eager':'lazy'} decoding="async" onError={()=>setFailed(name)}/>;
}
