'use client';
import Link from 'next/link';
import Marketplace from './Marketplace';

export default function PetListingView({kind}:{kind:'Adoption'}){
  return <main className="pm-pet-zone-page">
    <Link href="/pets">Back to Pets</Link>
    <h1>Adoption</h1>
    <Marketplace category="pets" query="" species="All" browseIntent={{kind,request:0}}/>
  </main>;
}
