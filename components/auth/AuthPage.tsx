'use client';

import {useEffect, useState} from 'react';
import {useRouter} from 'next/navigation';
import AnimatedAuth, {type AuthRole} from './AnimatedAuth';

export default function AuthPage({register = false}: {register?: boolean}) {
  const router = useRouter();
  const [role, setRole] = useState<AuthRole>('parent');
  // ?role=trainer opens the page on the Trainer tab (used by the footer link and the trainer portal).
  useEffect(() => { if (new URLSearchParams(window.location.search).get('role') === 'trainer') setRole('trainer'); }, []);
  // Optional ?next=/path (same-site paths only). Trainers go to the trainer portal, everyone else to the usual page.
  function afterLogin(){
    const next=new URLSearchParams(window.location.search).get('next')||'';
    const safe=/^\/(?![\/\\])/.test(next)&&next.length<200;
    router.replace(safe?next:role==='trainer'?'/trainer':'/transition');
  }
  return <AnimatedAuth register={register} role={role} onRole={setRole} onSuccess={afterLogin}/>;
}
