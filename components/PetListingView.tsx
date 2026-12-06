'use client';
import Marketplace from './Marketplace';

export default function PetListingView({kind}:{kind:'Adoption'}){
  return <main className="pm-pet-zone-page ad-page">
    <Marketplace category="pets" query="" species="All" variant="adoption" browseIntent={{kind,request:0}}/>
  </main>;
}
