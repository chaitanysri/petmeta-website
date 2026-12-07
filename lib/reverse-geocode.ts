export type GeoPlace={label:string;full:string};

/** Looks up a readable place name for GPS coordinates. Returns null if every lookup fails. */
export async function reverseGeocode(lat:number,lng:number):Promise<GeoPlace|null>{
  try{
    const r=await fetch('/api/geocode',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lat,lng})});
    if(r.ok){const d=await r.json();if(d?.label)return {label:d.label,full:d.full||d.label};}
  }catch{}
  // Backup lookup straight from the browser if our server lookup is unavailable.
  try{
    const r=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`);
    if(r.ok){
      const d=await r.json();
      const parts=[d.locality,d.city].filter(Boolean) as string[];
      const unique=parts.filter((p,i)=>parts.findIndex(q=>q.toLowerCase()===p.toLowerCase())===i);
      const label=(unique.length?unique:[d.principalSubdivision].filter(Boolean)).join(', ');
      if(label)return {label,full:[...unique,d.principalSubdivision,d.postcode].filter(Boolean).join(', ')};
    }
  }catch{}
  return null;
}
