'use client';

import {useRouter} from 'next/navigation';
import AnimatedAuth from './AnimatedAuth';

export default function AuthPage({register = false}: {register?: boolean}) {
  const router = useRouter();
  // Optional ?next=/path (same-site paths only), e.g. the trainer login sends people back to /trainer.
  function afterLogin(){
    const next=new URLSearchParams(window.location.search).get('next')||'';
    router.replace(/^\/(?![\/\\])/.test(next)&&next.length<200?next:'/transition');
  }
  return <AnimatedAuth register={register} onSuccess={afterLogin}/>;
}
