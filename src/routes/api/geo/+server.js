import { json } from '@sveltejs/kit';

/**
 * The visitor's coarse country, from Vercel's edge (the request's IP, never
 * the device's location). Pages the CDN shares leave it out, so the
 * declaration's country picker asks here instead. Tiny and never cached.
 */
export function GET({ request }) {
  return json(
    { country: request.headers.get('x-vercel-ip-country') || null },
    { headers: { 'cache-control': 'private, no-store' } }
  );
}
