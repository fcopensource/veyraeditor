'use client';
import Script from 'next/script';
import {usePathname} from 'next/navigation';
import {ADSENSE_CLIENT} from '@/lib/site';

/* Pages that must never show ads: sign-in and account screens, private rooms and members-only areas.
   AdSense doesn't allow ads on pages without publisher content, such as login or error screens. */
const NO_ADS=[/^\/(login|register|forgot-password|reset-password|dashboard)(\/|$)/,/^\/connect\/./,/^\/flight-lab(\/|$)/,/^\/api\//];

/** Loads Google AdSense (Auto ads) on content pages. */
export function AdSense(){
  const path=usePathname()||'/';
  if(NO_ADS.some(rule=>rule.test(path)))return null;
  return <Script id="adsense" async strategy="afterInteractive" crossOrigin="anonymous"
    src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}/>;
}
