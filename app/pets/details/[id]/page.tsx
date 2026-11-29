import {notFound} from 'next/navigation';
import PetDetailView from '@/components/PetDetailView';
import petProfiles from '@/lib/pet-breed-catalog.json';
import {petCategory} from '@/lib/pet-catalog';
import {storeProducts} from '@/lib/store-catalog';
export function generateMetadata({params}:{params:{id:string}}){const pet=petProfiles.find(item=>item.id===params.id);return {other:pet?{'petmeta-profile':JSON.stringify({id:pet.id,name:pet.name,species:pet.species})}:undefined,title:pet?`${pet.name} | PetMeta Pet Collection`:'Pet not found | PetMeta'};}
export default function Page({params}:{params:{id:string}}){const pet=petProfiles.find(item=>item.id===params.id);if(!pet)notFound();const plural=petCategory(pet.species.toLowerCase())?.plural||'Pets';const related=storeProducts.filter(item=>item.species===pet.species&&['food','accessories'].includes(item.category)).map(({id,name,category})=>({id,name,category}));return <PetDetailView pet={pet} plural={plural} related={related}/>;}
