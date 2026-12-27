import type { MetadataRoute } from 'next';
import { profile } from '@/data/profile';
import { BROWSER_COLOR, SITE_NAME, SPLASH_COLOR } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: 'Dr. Christeen',
    description: profile.summary,
    start_url: '/',
    // A home-screen shortcut, not an app: booking leads out to WhatsApp, the
    // phone and maps, and those need the browser's own back button.
    display: 'browser',
    background_color: SPLASH_COLOR,
    theme_color: BROWSER_COLOR,
    lang: 'en',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
