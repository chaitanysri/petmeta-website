import PetMeta from '@/components/PetMeta';
import { notFound } from 'next/navigation';
export default function Page({params}:{params:{path:string[]}}){const route=params.path.join('/');if(!['bookings','chat','profile','transition'].includes(route)&&!/^booking\/[\w-]+$/.test(route))notFound();return <PetMeta route={route}/>}
