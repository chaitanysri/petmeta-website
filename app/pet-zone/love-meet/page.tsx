import SitePage from '@/components/SitePage';
import LoveMeet from '@/components/LoveMeet';

export const metadata={title:'Love Meet | PetMeta',description:'Find a caring match for your pet. Responsible, owner-to-owner introductions reviewed by the PetMeta team.'};

export default function Page(){
  return <SitePage><LoveMeet/></SitePage>;
}
