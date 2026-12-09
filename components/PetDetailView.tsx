import Link from 'next/link';
import {ArrowLeft,Cake,HeartPulse,Hourglass,Info,PawPrint,Ruler,Smile,Syringe,Tag,Users} from 'lucide-react';
import type {PetProfile} from '@/lib/pet-catalog';
import PetPortrait from './PetPortrait';
import {PetBuyNow,PetSave,PetZoom} from './PetDetailActions';

type Related={id:string;name:string;category:string;price:number;mrp:number;brand:string;description:string};
type More={id:string;name:string;image:string;price:number;ageLabel:string;gender:string};

const rupees=(n:number)=>'₹'+n.toLocaleString('en-IN');

/** "Typical adult range: about 25–34 kg" → "25–34 kg". Falls back to a short first clause. */
function shortSize(size:string){
  const about=size.match(/about\s+([^)]+?)\)?$/i);
  if(about)return about[1].trim();
  if(/depends on/i.test(size))return 'Varies by breed';
  const first=size.replace(/^Typically\s+/i,'').split(/ with |,|\(/)[0].trim();
  return first.charAt(0).toUpperCase()+first.slice(1);
}
/** "10 to 14 years" → "10–14 years" */
function shortLifespan(text:string){
  const m=text.match(/^(\d+\+?)\s*to\s*(\d+\+?)\s*years/i);
  return m?`${m[1]}–${m[2]} years`:text;
}
const otherPets=(v:string)=>/^depends$/i.test(v.trim())?'Varies from pet to pet. Arrange a calm first meeting before you decide.':v;
const hasVaccinationRecord=(v:string)=>!/^not provided$/i.test(v.trim());

export default function PetDetailView({pet,plural,related,more}:{pet:PetProfile;plural:string;related:Related[];more:More[]}){
  const slug=pet.species.toLowerCase();
  const size=shortSize(pet.size);
  const vaccinated=hasVaccinationRecord(pet.vaccinationStatus);

  const glance=[
    {label:'Gender',value:pet.gender,Icon:Tag},
    {label:'Age',value:pet.ageLabel,Icon:Cake},
    {label:'Adult size',value:size,Icon:Ruler},
    {label:'Lifespan',value:shortLifespan(pet.lifespan),Icon:Hourglass},
  ];

  return <div className="pdp">
    <main className="pdp-main" data-profile-id={pet.id} data-profile-species={pet.species}>
      <Link href={'/pets/'+slug} className="pdp-back"><ArrowLeft size={18}/> Back to {plural}</Link>

      <div className="pdp-top">
        <div className="pdp-photo">
          <span className="pdp-chip"><PawPrint size={16}/>{pet.species}</span>
          <PetPortrait pet={pet} loading="eager"/>
          <PetZoom pet={{id:pet.id,name:pet.name,image:pet.image}}/>
        </div>

        <section className="pdp-sheet pdp-intro" aria-labelledby="pdp-name">
          <h1 id="pdp-name">{pet.name}</h1>
          {pet.breed!==pet.name&&<p className="pdp-breed">{pet.breed}</p>}

          <div className="pdp-buy">
            <p className="pdp-price"><span>Illustrative price</span><strong>{rupees(pet.price)}</strong></p>
            <div className="pdp-actions"><PetBuyNow pet={{id:pet.id,name:pet.name,species:pet.species,breed:pet.breed,price:pet.price,ageLabel:pet.ageLabel,gender:pet.gender}}/><PetSave id={pet.id}/></div>
          </div>

          <dl className="pdp-glance">
            {glance.map(({label,value,Icon})=><div key={label}>
              <Icon aria-hidden="true" size={22}/>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>)}
          </dl>
          {size!==pet.size&&<p className="pdp-size-note">{pet.size}</p>}
        </section>
      </div>

      <section className="pdp-sheet pdp-care" aria-label="Personality and care">
        <div className="pdp-care-col">
          <h2>Personality</h2>
          <dl className="pdp-rows">
            <div><Smile aria-hidden="true"/><dt>Temperament</dt><dd>{pet.temperament}</dd></div>
            <div><Users aria-hidden="true"/><dt>With other pets</dt><dd>{otherPets(pet.friendlyWithOtherPets)}</dd></div>
          </dl>
        </div>
        <div className="pdp-care-col">
          <h2>Health and care</h2>
          <dl className="pdp-rows">
            <div>
              <Syringe aria-hidden="true"/>
              <dt>Vaccination</dt>
              <dd>
                <span className={'pdp-status '+(vaccinated?'is-ok':'is-ask')}>{vaccinated?pet.vaccinationStatus:'Record not provided'}</span>
                {pet.vaccinationAdvice}
              </dd>
            </div>
            <div><HeartPulse aria-hidden="true"/><dt>Daily care</dt><dd>{pet.healthAndCare}</dd></div>
          </dl>
        </div>
        <p className="pdp-note"><Info size={18} aria-hidden="true"/><span>Sample profile with an AI-generated image. Breed is identified by appearance only, and no live availability is implied. Confirm age, health, pedigree and care needs with a real caregiver.</span></p>
      </section>

      {related.length>0&&<section className="pdp-sheet pdp-shop" aria-labelledby="pdp-shop-title">
        <div className="pdp-section-head">
          <h2 id="pdp-shop-title">Food and accessories for {plural.toLowerCase()}</h2>
          <p><Link href="/food">All food</Link><Link href="/accessories">All accessories</Link></p>
        </div>
        <ul className="pdp-products">
          {related.map(item=>{
            const off=item.mrp>item.price?Math.round((1-item.price/item.mrp)*100):0;
            return <li key={item.id}>
              <Link href={'/'+item.category}>
                <span className="pdp-product-text">
                  <b>{item.name}</b>
                  <small>{item.brand} · {item.description.replace(/^Sample product\s*·\s*/,'')}</small>
                </span>
                <span className="pdp-product-price">
                  <b>{rupees(item.price)}</b>
                  {off>0&&<small><s>{rupees(item.mrp)}</s> {off}% off</small>}
                </span>
              </Link>
            </li>;
          })}
        </ul>
      </section>}

      {more.length>0&&<section className="pdp-more" aria-labelledby="pdp-more-title">
        <div className="pdp-section-head">
          <h2 id="pdp-more-title">More {plural.toLowerCase()} to meet</h2>
          <p><Link href={'/pets/'+slug}>See all {plural.toLowerCase()}</Link></p>
        </div>
        <ul>
          {more.map(item=><li key={item.id}>
            <Link href={'/pets/details/'+item.id}>
              <span className="pdp-more-photo"><PetPortrait pet={item}/></span>
              <b>{item.name}</b>
              <small>{item.gender} · {item.ageLabel}</small>
              <span className="pdp-more-price">{rupees(item.price)}</span>
            </Link>
          </li>)}
        </ul>
      </section>}
    </main>
  </div>;
}
