'use client';
import type {ReactNode} from 'react';
import SiteHeader, {type SiteHeaderProps} from './SiteHeader';
import ShopFooter from './ShopFooter';

export default function StoreLayout({children, header, hidden, footerContent}:{
  children: ReactNode;
  header?: SiteHeaderProps;
  hidden?: boolean;
  footerContent?: ReactNode;
}) {
  return <>
    <div className="delivery-home pm-site-chrome" hidden={hidden}><SiteHeader {...header}/></div>
    {children}
    <div className="delivery-home pm-site-chrome" hidden={hidden}>{footerContent}<ShopFooter/></div>
  </>;
}
