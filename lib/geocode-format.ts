// Pure helpers that turn geocoder / landmark data into the short place name shown in the header.
export type Found={label:string;full:string;area:string;city:string;state:string;postcode:string;landmark:string};

const clean=(s:string)=>s.replace(/\s+(urban|rural)$/i,'').trim();
const uniq=(list:string[])=>list.filter((p,i)=>p&&list.findIndex(q=>q.toLowerCase()===p.toLowerCase())===i);
const admin=/(district|mandal|taluk|taluka|tehsil|division|county)$/i;

/** Short name for the header: "Near <landmark>" or the street, then the local area, then the city. */
export function makeLabel(primary:string,area:string,city:string,state:string):string{
  const parts=uniq([primary,area,city].map(s=>s.trim()));
  return (parts.length?parts:[state].filter(Boolean)).join(', ');
}

/** Reads an OpenStreetMap Nominatim reverse result. */
export function fromNominatim(data:any,landmark=''):Found|null{
  const a=data?.address;
  if(!a)return null;
  const drop=new Set([a.country,a.state,a.postcode,a.state_district,a.county].filter(Boolean).map((x:string)=>x.toLowerCase()));
  const kept:string[]=String(data.display_name||'').split(',').map(s=>s.trim()).filter(p=>p&&!drop.has(p.toLowerCase())&&!admin.test(p)&&!/^\d+$/.test(p));
  const city=clean(a.city||a.town||a.municipality||kept.find(p=>/\s(urban|rural)$/i.test(p))||String(a.state_district||'').replace(/\s+district$/i,''));
  const primary=kept[0]||a.road||'';
  const areas=kept.filter(p=>p!==primary&&clean(p).toLowerCase()!==city.toLowerCase()&&!/\s(urban|rural)$/i.test(p));
  const area=areas[areas.length-1]||'';
  const lead=landmark?`Near ${landmark}`:primary;
  const label=makeLabel(lead,area,city,a.state||'');
  if(!label)return null;
  return {label,full:data.display_name||label,area,city,state:a.state||'',postcode:a.postcode||'',landmark};
}

const WEIGHT:Record<string,number>={cinema:10,theatre:10,mall:9,hospital:8,place_of_worship:7,college:7,university:7,attraction:6,hotel:6,supermarket:6,department_store:6,park:6,stadium:6,apartments:5,commercial:5,retail:5,residential:4,school:5,bank:4,restaurant:3,fuel:3,bus_station:5,marketplace:6,clinic:4};

/** Picks the most recognisable named place from OpenStreetMap elements near the point. */
export function pickLandmark(elements:any[],lat:number,lng:number):string{
  const rad=(n:number)=>n*Math.PI/180;
  const dist=(la:number,lo:number)=>6371000*2*Math.asin(Math.sqrt(Math.sin(rad(la-lat)/2)**2+Math.cos(rad(lat))*Math.cos(rad(la))*Math.sin(rad(lo-lng)/2)**2));
  let best='',bestScore=-Infinity;
  for(const e of elements||[]){
    const t=e.tags||{};
    const name:string=t['name:en']||t.name||'';
    if(!name||!/[A-Za-z]/.test(name)||/[^\u0000-\u024F\s]/.test(name))continue;
    const la=e.lat??e.center?.lat,lo=e.lon??e.center?.lon;
    if(typeof la!=='number'||typeof lo!=='number')continue;
    const kind=t.amenity||t.shop||t.tourism||t.leisure||t.building||'';
    const score=(WEIGHT[kind]??2)-dist(la,lo)/60;
    if(score>bestScore){bestScore=score;best=name;}
  }
  return best;
}
