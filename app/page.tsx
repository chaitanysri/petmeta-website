'use client';
import {useRouter} from 'next/navigation';
import Intro from '@/components/animation/Intro';

export default function Page(){
  const router=useRouter();
  return <Intro onDone={()=>router.replace('/login')}/>;
}
