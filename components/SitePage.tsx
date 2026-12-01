'use client';
import type {ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import Marketplace from './Marketplace';
import StoreLayout from './StoreLayout';
import {DropdownProvider} from './useDropdown';

export default function SitePage({children}:{children:ReactNode}) {
  const path=usePathname();
  const ownsCart=path==='/pets/adoption'||path==='/pets/acquire';
  return <DropdownProvider>
    <StoreLayout footerContent={!ownsCart&&<Marketplace category="pets" query="" species="All" cartOnly/>}>
      {children}
    </StoreLayout>
  </DropdownProvider>;
}
