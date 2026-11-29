import Link from 'next/link';
import {ArrowLeft,Info,PawPrint} from 'lucide-react';
import type {PetProfile} from '@/lib/pet-catalog';
import PetPortrait from './PetPortrait';
import {PetSave,PetZoom} from './PetDetailActions';

export default function PetDetailView({pet,plural,related}:{pet:PetProfile;plural:string;related:{id:string;name:string;category:string}[]}){
  const slug=pet.species.toLowerCase();
  const fields=[
    ['Gender',pet.gender],
    ['Age',pet.ageLabel],
    ['Typical size',pet.size],
    ['Typical temperament',pet.temperament],
    ['Friendly with other pets',pet.friendlyWithOtherPets],
    ['Vaccination status',pet.vaccinationStatus],
    ['Vaccination advice',pet.vaccinationAdvice],
    ['Health and care',pet.healthAndCare],
    ['Typical lifespan',pet.lifespan],
  ];


  return <div className="pet-reference-page">
    <main className="pet-reference-main" data-profile-id={pet.id} data-profile-species={pet.species}>
      <Link href={'/pets/'+slug} className="pet-reference-back"><ArrowLeft size={20}/> Back to {plural}</Link>
      <div className="pet-reference-columns">
        <div className="pet-reference-media"><div className="pet-reference-hero">
          <span className="pet-reference-chip"><PawPrint size={18}/>{pet.species}</span>
          <PetPortrait pet={pet} loading="eager"/>
          <PetZoom pet={{id:pet.id,name:pet.name,image:pet.image}}/>
        </div></div>
        <section className="pet-reference-info">
          <p className="pet-reference-eyebrow">PETMETA PET COLLECTION</p>
          <h1>{pet.name}</h1>
          <div className="pet-reference-meta"><span><PawPrint size={18}/> {pet.species}</span><i/> <span>{pet.breed}</span></div>
          <div className="pet-reference-price"><small>Illustrative price</small><strong>₹{pet.price.toLocaleString('en-IN')}</strong></div>
          <dl className="pet-reference-facts">{fields.map(([label,value])=><div key={label}><Info aria-hidden="true"/><dt><b>{label}</b></dt><dd>{value}</dd></div>)}</dl>
          <div className="pet-reference-actions"><PetSave id={pet.id}/></div>
          <p className="pet-reference-disclaimer">Sample profile. Breed is identified by appearance only; confirm pedigree with the caregiver.</p>
          <p className="pet-reference-disclaimer">AI-generated image; no live availability is implied. Confirm age, health, pedigree and care needs with a real caregiver.</p>
        </section>
      </div>
      <section className="pet-reference-related">
        <h2>Food and accessories for {plural.toLowerCase()}</h2>
        {related.length>0&&<ul>{related.map(item=><li key={item.id}><Link href={'/'+item.category}>{item.name}</Link></li>)}</ul>}
        <p><Link href="/food">Browse food</Link> · <Link href="/accessories">Browse accessories</Link></p>
      </section>
    </main>
  </div>;
}
