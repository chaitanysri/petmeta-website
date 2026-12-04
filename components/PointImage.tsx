'use client';
import {useState} from 'react';

/** Shows /category-photos/<name>.webp when a real photo exists, otherwise the fallback image, otherwise a skeleton. */
export default function PointImage({name,alt='',className,width,height,eager=true,fallback}:{name:string;alt?:string;className?:string;width:number;height:number;eager?:boolean;fallback?:string}){
  const sources=['/category-photos/'+name+'.webp',...(fallback?[fallback]:[])];
  const [state,setState]=useState<{name:string;n:number}>({name,n:0});
  const n=state.name===name?state.n:0;
  if(n>=sources.length) return <span className={[className,'pm-category-image-placeholder'].filter(Boolean).join(' ')} style={{aspectRatio:width+'/'+height}} role={alt?'img':undefined} aria-label={alt?alt+' unavailable':undefined} aria-hidden={alt?undefined:true}/>;
  return <img className={className} src={sources[n]} alt={alt} width={width} height={height} loading={eager?'eager':'lazy'} decoding="async" onError={()=>setState({name,n:n+1})}/>;
}
