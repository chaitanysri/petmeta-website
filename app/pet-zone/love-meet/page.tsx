import Link from 'next/link';
import SitePage from '@/components/SitePage';

export const metadata={title:'Love Meet | PetMeta'};

export default function Page(){
  const configuredUrl=process.env.NEXT_PUBLIC_PETMETA_ANDROID_URL;
  const appUrl=configuredUrl?.startsWith('https://') ? configuredUrl : undefined;
  return <SitePage><main className="pm-pet-zone-page">
    <Link href="/pet-zone">Back to Pet Zone</Link>
    <h1>Love Meet</h1>
    <p>Use Love Meet in the PetMeta Android app to discover pet matches and chat with other pet parents.</p>
    {appUrl?<a href={appUrl}>Open or download the PetMeta Android app</a>:<p>Open Love Meet inside the PetMeta Android app. A download link is currently unavailable.</p>}
  </main></SitePage>;
}
