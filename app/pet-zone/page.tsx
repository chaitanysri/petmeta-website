import Link from 'next/link';
import PetZoneTiles from '@/components/PetZoneTiles';
import SitePage from '@/components/SitePage';

export const metadata={title:'Pet Zone | PetMeta'};

export default function Page(){
  return <SitePage><main className="pm-pet-zone-page">
    <Link href="/home#pet-zone">Back to Home</Link>
    <h1>Pet Zone</h1>
    <PetZoneTiles group="petzone" full/>
  </main></SitePage>;
}
