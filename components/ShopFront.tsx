'use client';
import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {MapPin, Heart, ShoppingBag, UserRound, ChevronDown, ArrowRight, ArrowLeft, Truck, ShieldCheck, RefreshCw, Stethoscope, X, Plus, Minus, Pause, Play, CalendarDays, Instagram, Facebook, Youtube, MessageCircle, Mail, Phone, Clock, Headphones} from 'lucide-react';
import {SOCIAL_LINKS,CONTACT} from '@/lib/site-links';
import {preloadAuthAssets} from '@/lib/preload-auth';
import {useAuthSession} from './auth/AuthSession';
import BreedCollections,{tilePosition} from './BreedCollections';
import PhotoBreeds from './PhotoBreeds';
import HomeHero,{HomeBanner} from './HomeHero';
import SmallPetsWeb from './SmallPetsWeb';
import HomeDiscovery from './HomeDiscovery';
import StoreMotion from './StoreMotion';
import BombDeals from './BombDeals';
import PetMetaLogo from './PetMetaLogo';
import ShopSection from './ShopSection';
import StoreLayout from './StoreLayout';
import type {ReactNode} from 'react';
import type { ShopMenuAction } from '@/lib/shop-menu';
import {useDeals} from '@/lib/bomb-deals';
import {storeProducts} from '@/lib/store-catalog';
import {actionHref} from '@/lib/category-pages';
export default function ShopFront({category,choose,query,setQuery,onNotice,locationLabel,locationOpen,onLocationClick,locationTrigger,children}:{children:ReactNode;category:string;choose:(s:string)=>void;query:string;setQuery:(s:string)=>void;onNotice:(s:string)=>void;locationLabel:string;locationOpen:boolean;onLocationClick:()=>void;locationTrigger:(node:HTMLButtonElement|null)=>void}){
 const router=useRouter();
 const {user,logout}=useAuthSession();
 const [cart,setCart]=useState<Record<string,number>>({}),[saved,setSaved]=useState<string[]>([]),[max,setMax]=useState(1500),[brand,setBrand]=useState('All'),[sort,setSort]=useState('featured'),[wishOnly,setWishOnly]=useState(false),[seconds,setSeconds]=useState(0);
 useEffect(()=>{const load=()=>{try{setCart(JSON.parse(localStorage.getItem('pm-store-cart')||'{}'));setSaved(JSON.parse(localStorage.getItem('pm-market-saved')||'[]'))}catch{}};load();window.addEventListener('pm-store-change',load);const tick=()=>{const now=new Date(),end=new Date();end.setHours(24,0,0,0);setSeconds(Math.floor((+end-+now)/1000))};tick();const timer=setInterval(tick,1000);return()=>{window.removeEventListener('pm-store-change',load);clearInterval(timer)}},[]);
 useEffect(()=>{if(new URLSearchParams(window.location.search).get('wishlist')==='1'){choose('all');setWishOnly(true);setTimeout(()=>document.getElementById('shop-products')?.scrollIntoView({behavior:'smooth'}),400)}},[]);
 function select(c:string){if(["dogs","cats","app"].includes(c)){setQuery("");document.getElementById(c==="app"?"petmeta-app":c==="dogs"?"dog-breeds":"cat-breeds")?.scrollIntoView({behavior:"smooth"});return;}setWishOnly(false);choose(c);if(!['pets','grooming','vet'].includes(c))setTimeout(()=>document.getElementById('shop-products')?.scrollIntoView({behavior:'smooth'}),50)}
 const showMore=category!=='all'||wishOnly||!!query;
 function goHome(){setWishOnly(false);setQuery('');choose('all');window.scrollTo({top:0,behavior:'smooth'})}
 function menuAction(action:ShopMenuAction){
  const href=actionHref(action);
  if(href)router.push(href);
  else if(action.type==='category'){setQuery(action.query||'');select(action.category)}
  else if(action.type==='product')window.dispatchEvent(new CustomEvent('pm-open-product',{detail:action.productId}));
  else if(action.type==='pet')router.push(action.pet==='all'?'/pets':`/pets/${action.pet}`);
  else if(action.type==='appointments')window.dispatchEvent(new Event('pm-open-appointments'));
  else setTimeout(()=>document.querySelector(action.selector)?.scrollIntoView({behavior:'smooth',block:'start'}),0);
 }
 function quantity(id:string,d:number){window.dispatchEvent(new CustomEvent('pm-open-product',{detail:id}));onNotice('This catalogue item is a preview. Choose a published seller product to purchase.')}
 function favourite(id:string){const next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];localStorage.setItem('pm-market-saved',JSON.stringify(next));setSaved(next);window.dispatchEvent(new Event('pm-store-change'))}
 const siteHandlers=useRef<{action:(a:ShopMenuAction)=>void;home:()=>void;wish:()=>void}>({action:()=>{},home:()=>{},wish:()=>{}});
 siteHandlers.current={action:menuAction,home:goHome,wish:()=>{choose('all');setWishOnly(true);setTimeout(()=>document.getElementById('shop-products')?.scrollIntoView({behavior:'smooth'}),60)}};
 useEffect(()=>{const a=(e:Event)=>siteHandlers.current.action((e as CustomEvent).detail);const h=()=>siteHandlers.current.home();const w=()=>siteHandlers.current.wish();window.addEventListener('pm-site-action',a);window.addEventListener('pm-site-home',h);window.addEventListener('pm-site-wishlist',w);return()=>{window.removeEventListener('pm-site-action',a);window.removeEventListener('pm-site-home',h);window.removeEventListener('pm-site-wishlist',w)}},[]);
 const {price:dealPrice}=useDeals();
 const pricedProducts=storeProducts.map(p=>({...p,price:dealPrice(p.id,p.price)}));
 const count=Object.values(cart).reduce((a,b)=>a+b,0);
 const filtered=pricedProducts.filter(p=>(category==='all'||category==='offers'||category==='pets'||category==='vet'||p.category===category)&&p.price<=max&&(brand==='All'||p.brand===brand)&&(!wishOnly||saved.includes(p.id))&&`${p.name} ${p.description} ${p.brand}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:0);
 function card(p:typeof storeProducts[number],deal=false){return <article className="shop-product" key={p.id}><button type="button" className="pd-card-open" aria-label={`View ${p.name} details`} onClick={()=>window.dispatchEvent(new CustomEvent('pm-open-product',{detail:p.id}))}><div className="product-photo" style={{backgroundPosition:tilePosition(p.tile)}} role="img" aria-label={p.name}/></button><button className="shop-heart" aria-label={`Wishlist ${p.name}`} aria-pressed={saved.includes(p.id)} onClick={()=>favourite(p.id)}><Heart size={18} fill={saved.includes(p.id)?'#ffc800':'none'}/></button>{deal&&<span className="limited-ribbon">LIMITED TIME</span>}<div className="shop-product-copy"><small>{p.brand} · Sample product</small><h3><button type="button" className="pd-card-name" onClick={()=>window.dispatchEvent(new CustomEvent('pm-open-product',{detail:p.id}))}>{p.name}</button></h3><span className="product-rating">☆ Not yet reviewed</span><div className="price-line"><b>₹{p.price}</b><del>₹{p.mrp}</del><em>{Math.round((1-p.price/p.mrp)*100)}% off</em></div><button className="shop-add" onClick={()=>quantity(p.id,1)}>View details <Plus size={15}/></button></div></article>}
 return <><StoreMotion/>
 <StoreLayout header={{category,query,locationLabel,locationOpen,locationTrigger,onLocationClick,onMenuAction:menuAction,onHome:goHome,onNotice,onAccountItem:t=>{if(t==='My Pets')select('pets');else{setWishOnly(true);document.getElementById('shop-products')?.scrollIntoView({behavior:'smooth'})}},onWishlist:()=>{choose('all');setWishOnly(true);document.getElementById('shop-products')?.scrollIntoView({behavior:'smooth'})}}}>
 <HomeHero/>
 <HomeBanner/>
 <div className="shop-main shop-home-main"><HomeDiscovery/><BombDeals onNotice={onNotice}/>
 {showMore&&<><PhotoBreeds query={query}/><SmallPetsWeb/><BreedCollections query={query} cart={cart} add={(id,d=1)=>quantity(id,d)}/><ShopSection id="shop-products" className="shop-products-area"><div className="shop-section-title"><div><span>THOUGHTFULLY PICKED. HAPPILY PRICED.</span><h2>{wishOnly?'Your wishlist':query?`Results for “${query}”`:'Everyday love, extraordinary finds.'}</h2></div><small>Preview catalog · Prices and offers are examples</small></div>
 <div className="shop-filter-bar"><label>Budget <input type="range" min="200" max="1500" step="50" value={max} onChange={e=>setMax(+e.target.value)}/> ₹{max}</label><label>Brand <select value={brand} onChange={e=>setBrand(e.target.value)}><option>All</option><option>PetMeta</option><option>Paw Pantry</option><option>Kind Paws</option></select></label><select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select><button onClick={()=>{setMax(1500);setBrand('All');setQuery('');setWishOnly(false);choose('all')}}>Clear filters</button></div>
 {([['food','Deals on Pet Food','GOOD FOOD. EVEN BETTER DAYS.'],['grooming','Grooming Essentials','A LITTLE PAMPERING GOES A LONG WAY.'],['health','Health & Wellness','THOUGHTFUL CARE FOR EVERY LIFE STAGE.'],['accessories','Trending Toys & Accessories','MORE PLAY. MORE TAIL WAGS.']] as string[][]).map(([c,title,kicker])=>{const row=filtered.filter(p=>p.category===c);return row.length?<section className="shop-product-section" key={c}><div className="shop-row-banner"><div><small>{kicker}</small><h2>{title}</h2></div><button onClick={()=>select(c)}>View all <ArrowRight size={16}/></button></div><div className="shop-product-row">{row.map(p=>card(p))}</div></section>:null})}{!filtered.length&&<p className="market-empty">No products match. Clear a filter or try another search.</p>}
 </ShopSection><ShopSection className="shop-booking-cta"><div className="booking-lifestyle lifestyle-photo" role="img" aria-label="Professional groomer caring for a spaniel" style={{backgroundPosition:tilePosition(7,3)}}/><div><span>GOOD CARE IS ALWAYS CLOSE.</span><h2>A fresh groom.<br/>A little peace of mind.</h2><p>Book a grooming session or vet visit near you.</p><button onClick={()=>select('grooming')}>Book grooming <ArrowRight size={17}/></button><button className="secondary" onClick={()=>select('vet')}>Find a vet</button></div></ShopSection>
 <section className="shop-trust">{[[Truck,'Fast Delivery','Delivery options shown when stores connect'],[Stethoscope,'Expert veterinary care','Check credentials with your chosen provider'],[ShieldCheck,'Genuine Products','Seller details available before purchase'],[RefreshCw,'Easy Returns','Review the seller’s terms before ordering']].map(([Icon,title,desc]:any)=><div key={title}><Icon size={24}/><div><b>{title}</b><small>{desc}</small></div></div>)}</section>
 <section className="daily-deals"><div className="shop-row-banner"><div><small>A LITTLE TREAT FOR TODAY.</small><h2>Deals of the day</h2></div><div className="deals-clock"><span>Preview ends in</span><b>{String(Math.floor(seconds/3600)).padStart(2,'0')} : {String(Math.floor(seconds/60)%60).padStart(2,'0')} : {String(seconds%60).padStart(2,'0')}</b></div></div><div className="shop-product-row">{pricedProducts.filter(p=>p.category==='offers').map(p=>card(p,true))}</div></section></>}</div>
 {children}</StoreLayout></>
}
