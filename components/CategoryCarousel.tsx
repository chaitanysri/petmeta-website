'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';
import './category-carousel.css';

export type CarouselSlide={image:string;title:string;chips:string[];cta:string;onCta:()=>void};

/** Rotating banner for the hero card on category pages. Pauses on hover, focus or touch, and never auto-plays for visitors who prefer reduced motion. */
export default function CategoryCarousel({slides,label,variant}:{slides:CarouselSlide[];label:string;variant?:'hero'}){
  const count=slides.length;
  const [index,setIndex]=useState(0),[hover,setHover]=useState(false),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false);
  const touchX=useRef<number|null>(null);
  const go=useCallback((n:number)=>setIndex(((n%count)+count)%count),[count]);
  const playing=count>1&&!hover&&!paused&&!reduced;

  useEffect(()=>{const q=window.matchMedia('(prefers-reduced-motion: reduce)');setReduced(q.matches);const f=()=>setReduced(q.matches);q.addEventListener('change',f);return()=>q.removeEventListener('change',f)},[]);
  useEffect(()=>{setIndex(0)},[label,count]);
  useEffect(()=>{if(!playing)return;const id=window.setTimeout(()=>setIndex(i=>(i+1)%count),5000);return()=>window.clearTimeout(id)},[playing,index,count]);

  if(count===0)return null;
  return <section className={`pm-carousel${variant==='hero'?' pm-carousel--hero':''}`} aria-roledescription="carousel" aria-label={label}
    onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocus={()=>setHover(true)} onBlur={()=>setHover(false)}
    onKeyDown={e=>{if(e.key==='ArrowLeft')go(index-1);if(e.key==='ArrowRight')go(index+1)}}
    onTouchStart={e=>{touchX.current=e.touches[0].clientX;setHover(true)}}
    onTouchEnd={e=>{const start=touchX.current;touchX.current=null;setHover(false);if(start===null)return;const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>40)go(index+(dx<0?1:-1))}}>
    <div className="pm-carousel-track" style={{transform:`translateX(-${index*100}%)`}} aria-live={playing?'off':'polite'}>
      {slides.map((s,i)=><div key={s.title} className="pm-carousel-slide" role="group" aria-roledescription="slide" aria-label={`${i+1} of ${count}`} aria-hidden={i!==index}>
        <img src={s.image} alt="" width={768} height={432} loading={i===0?'eager':'lazy'} decoding="async"/>
        <div className="pm-carousel-cap">
          <b>{s.title}</b>
          {s.chips.length>0&&<span>{s.chips.join(' · ')}</span>}
          <button type="button" tabIndex={i===index?0:-1} onClick={s.onCta}>{s.cta} →</button>
        </div>
      </div>)}
    </div>
    <div className="pm-carousel-scrim" aria-hidden="true"/>
    {count>1&&<>
      <button type="button" className="pm-carousel-arrow pm-carousel-prev" aria-label="Previous slide" onClick={()=>go(index-1)}><ChevronLeft size={20}/></button>
      <button type="button" className="pm-carousel-arrow pm-carousel-next" aria-label="Next slide" onClick={()=>go(index+1)}><ChevronRight size={20}/></button>
      <button type="button" className="pm-carousel-pause" aria-label={paused?'Start slideshow':'Pause slideshow'} onClick={()=>setPaused(p=>!p)}>{paused||reduced?<Play size={14}/>:<Pause size={14}/>}</button>
      <div className="pm-carousel-dots">{slides.map((s,i)=><button key={s.title} type="button" className={i===index?'on':''} aria-label={`Show ${s.title}`} aria-current={i===index} onClick={()=>go(i)}/>)}</div>
    </>}
  </section>;
}
