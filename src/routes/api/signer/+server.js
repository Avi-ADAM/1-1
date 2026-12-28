import { json } from '@sveltejs/kit';

/**
 * This visitor's own signature id, for their personal link. Someone who signed
 * on www or a sister site carries it in the `fpval` cookie on .1lev1.com, which
 * is httpOnly: the page cannot read it, only this server can. Never cached.
 */
export function GET({ cookies }) {
  const id = cookies.get('fpval') ?? '';
  return json(
    { id: /^\d{1,12}$/.test(id) ? id : null },
    { headers: { 'cache-control': 'private, no-store' } }
  );
}
