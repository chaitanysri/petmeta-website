// Turns GPS coordinates into a readable place name, with a nearby landmark when one is known.
// Uses Google Geocoding when GOOGLE_MAPS_API_KEY is set, otherwise OpenStreetMap Nominatim.
import {fromNominatim,makeLabel,pickLandmark,type Found} from '@/lib/geocode-format';

const cache=new Map<string,{time:number;data:Found}>();
let lastNominatim=0;

async function google(lat:number,lng:number,key:string,landmark:string):Promise<Found|null>{
  const r=await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&language=en&key=${key}`,{signal:AbortSignal.timeout(8000)});
  if(!r.ok)return null;
  const data=await r.json();
  const top=data.results?.[0];
  if(!top)return null;
  const get=(...types:string[])=>{for(const t of types){const c=top.address_components?.find((x:any)=>x.types.includes(t));if(c)return c.long_name as string;}return '';};
  const area=get('sublocality_level_1','sublocality','neighborhood');
  const city=get('locality','administrative_area_level_2');
  const state=get('administrative_area_level_1');
  const lead=landmark?`Near ${landmark}`:(get('point_of_interest','premise','establishment')||get('route'));
  const label=makeLabel(lead,area,city,state);
  if(!label)return null;
  return {label,full:top.formatted_address||label,area,city,state,postcode:get('postal_code'),landmark};
}

async function nominatim(lat:number,lng:number,landmark:string):Promise<Found|null>{
  if(Date.now()-lastNominatim<1100)await new Promise(r=>setTimeout(r,1100));
  lastNominatim=Date.now();
  const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=en`,{
    headers:{'User-Agent':'PetMeta/1.0 (https://petmeta-website.vercel.app)','Accept':'application/json'},
    signal:AbortSignal.timeout(8000),
  });
  if(!r.ok)return null;
  return fromNominatim(await r.json(),landmark);
}

async function landmarkNear(lat:number,lng:number):Promise<string>{
  const around=`(around:250,${lat},${lng})`;
  const q=`[out:json][timeout:6];(`
    +`nwr${around}["name"]["amenity"~"^(cinema|theatre|hospital|clinic|college|university|school|place_of_worship|marketplace|bank|restaurant|fuel|bus_station)$"];`
    +`nwr${around}["name"]["shop"~"^(mall|supermarket|department_store)$"];`
    +`nwr${around}["name"]["tourism"~"^(hotel|attraction)$"];`
    +`nwr${around}["name"]["building"~"^(apartments|commercial|residential|retail|hotel)$"];`
    +`nwr${around}["name"]["leisure"~"^(park|stadium)$"];`
    +`);out center tags 60;`;
  try{
    const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','User-Agent':'PetMeta/1.0 (https://petmeta-website.vercel.app)'},body:'data='+encodeURIComponent(q),signal:AbortSignal.timeout(7000)});
    if(!r.ok)return '';
    const data=await r.json();
    return pickLandmark(data.elements||[],lat,lng);
  }catch{return '';}
}

export async function POST(req:Request){
  try{
    const {lat,lng}=await req.json();
    if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return Response.json({error:'Invalid location'},{status:400});
    const key=`${lat.toFixed(4)},${lng.toFixed(4)}`;
    const hit=cache.get(key);
    if(hit&&Date.now()-hit.time<600000)return Response.json(hit.data);
    const landmark=await landmarkNear(lat,lng);
    const gKey=process.env.GOOGLE_MAPS_API_KEY;
    const found=(gKey?await google(lat,lng,gKey,landmark).catch(()=>null):null)||await nominatim(lat,lng,landmark);
    if(!found)return Response.json({error:'No address found for this location.'},{status:404});
    cache.set(key,{time:Date.now(),data:found});
    return Response.json(found);
  }catch{
    return Response.json({error:'Could not look up your address. Please try again.'},{status:502});
  }
}
