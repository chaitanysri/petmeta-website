// Turns GPS coordinates into a readable place name.
// Uses Google Geocoding when GOOGLE_MAPS_API_KEY is set, otherwise OpenStreetMap Nominatim.
type Found={label:string;full:string;area:string;city:string;state:string;postcode:string};

const cache=new Map<string,{time:number;data:Found}>();
let lastNominatim=0;

function build(area:string,city:string,state:string,postcode:string,full:string):Found|null{
  const parts=[area,city].map(s=>s.trim()).filter(Boolean);
  const unique=parts.filter((p,i)=>parts.findIndex(q=>q.toLowerCase()===p.toLowerCase())===i);
  const label=(unique.length?unique:[state].filter(Boolean)).join(', ');
  if(!label)return null;
  return {label,full:full||[...unique,state,postcode].filter(Boolean).join(', '),area,city,state,postcode};
}

async function google(lat:number,lng:number,key:string):Promise<Found|null>{
  const r=await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&language=en&key=${key}`,{signal:AbortSignal.timeout(8000)});
  if(!r.ok)return null;
  const data=await r.json();
  const top=data.results?.[0];
  if(!top)return null;
  const get=(...types:string[])=>{for(const t of types){const c=top.address_components?.find((x:any)=>x.types.includes(t));if(c)return c.long_name as string;}return '';};
  return build(
    get('sublocality_level_1','sublocality','neighborhood','route'),
    get('locality','administrative_area_level_2'),
    get('administrative_area_level_1'),
    get('postal_code'),
    top.formatted_address||''
  );
}

async function nominatim(lat:number,lng:number):Promise<Found|null>{
  if(Date.now()-lastNominatim<1100)await new Promise(r=>setTimeout(r,1100));
  lastNominatim=Date.now();
  const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=en`,{
    headers:{'User-Agent':'PetMeta/1.0 (https://petmeta-website.vercel.app)','Accept':'application/json'},
    signal:AbortSignal.timeout(8000),
  });
  if(!r.ok)return null;
  const data=await r.json();
  const a=data.address;
  if(!a)return null;
  return build(
    a.suburb||a.neighbourhood||a.quarter||a.city_district||a.village||a.hamlet||a.road||'',
    a.city||a.town||a.municipality||a.state_district||a.county||'',
    a.state||'',
    a.postcode||'',
    data.display_name||''
  );
}

export async function POST(req:Request){
  try{
    const {lat,lng}=await req.json();
    if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return Response.json({error:'Invalid location'},{status:400});
    const key=`${lat.toFixed(4)},${lng.toFixed(4)}`;
    const hit=cache.get(key);
    if(hit&&Date.now()-hit.time<600000)return Response.json(hit.data);
    const found=process.env.GOOGLE_MAPS_API_KEY?await google(lat,lng,process.env.GOOGLE_MAPS_API_KEY).catch(()=>null)||await nominatim(lat,lng):await nominatim(lat,lng);
    if(!found)return Response.json({error:'No address found for this location.'},{status:404});
    cache.set(key,{time:Date.now(),data:found});
    return Response.json(found);
  }catch{
    return Response.json({error:'Could not look up your address. Please try again.'},{status:502});
  }
}
