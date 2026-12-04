// Google / Apple sign-in uses a Firebase popup, and Firebase only allows it on domains listed in
// Firebase Console > Authentication > Settings > Authorized domains. Vercel creates a new
// "...-git-<branch>-...vercel.app" address for every branch, and Firebase does not accept wildcards,
// so those preview addresses can never be listed ahead of time.
//
// To enable social sign-in on a specific preview address:
//   1. Add the host to Firebase "Authorized domains".
//   2. Add the same host to NEXT_PUBLIC_SOCIAL_AUTH_HOSTS in Vercel (comma separated), then redeploy.
// To allow every host (once you are sure Firebase is configured): NEXT_PUBLIC_SOCIAL_AUTH_ALL=true

const DEFAULT_HOSTS = [
  'localhost',
  '127.0.0.1',
  'petmeta-website.vercel.app',
  'petmeta-e8470.firebaseapp.com',
  'petmeta-e8470.web.app',
];

export const SOCIAL_AUTH_HOME = 'petmeta-website.vercel.app';

export function isSocialAuthHost(hostname: string): boolean {
  if (process.env.NEXT_PUBLIC_SOCIAL_AUTH_ALL === 'true') return true;
  const host = hostname.toLowerCase().replace(/:\d+$/, '');
  const extra = (process.env.NEXT_PUBLIC_SOCIAL_AUTH_HOSTS || '')
    .split(',').map(h => h.trim().toLowerCase()).filter(Boolean);
  if ([...DEFAULT_HOSTS, ...extra].includes(host)) return true;
  // Vercel preview / branch addresses are not authorized in Firebase unless listed above.
  if (host.endsWith('.vercel.app')) return false;
  // Custom domains are assumed to be authorized in Firebase.
  return true;
}
