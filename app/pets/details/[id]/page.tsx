import {notFound} from 'next/navigation';
import PetDetailView from '@/components/PetDetailView';
import petProfiles from '@/lib/pet-breed-catalog.json';
import {petCategory} from '@/lib/pet-catalog';
import {storeProducts} from '@/lib/store-catalog';

export function generateMetadata({params}:{params:{id:string}}){
  const pet=petProfiles.find(item=>item.id===params.id);
  return {
    other:pet?{'petmeta-profile':JSON.stringify({id:pet.id,name:pet.name,species:pet.species})}:undefined,
    title:pet?`${pet.name} | PetMeta Pet Collection`:'Pet not found | PetMeta',
  };
}

export default function Page({params}:{params:{id:string}}){
  const pet=petProfiles.find(item=>item.id===params.id);
  if(!pet)notFound();

  const plural=petCategory(pet.species.toLowerCase())?.plural||'Pets';

  const related=storeProducts
    .filter(item=>item.species===pet.species&&['food','accessories'].includes(item.category))
    .map(({id,name,category,price,mrp,brand,description})=>({id,name,category,price,mrp,brand,description}));

  // Up to four other pets of the same species, starting after this one so the list differs per page.
  const sameSpecies=petProfiles.filter(item=>item.species===pet.species);
  const at=sameSpecies.findIndex(item=>item.id===pet.id);
  const more=[...sameSpecies.slice(at+1),...sameSpecies.slice(0,at)].slice(0,4)
    .map(({id,name,image,price,ageLabel,gender})=>({id,name,image,price,ageLabel,gender}));

  return <PetDetailView pet={pet} plural={plural} related={related} more={more}/>;
}
