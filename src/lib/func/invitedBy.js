/**
 * Who invited this visitor: the signatory id from the personal link they came
 * through (`/hascama?by=<id>`, stored by hascama/+page.svelte). Sent with the
 * signature so www.1lev1.com/api/chezin can credit the inviter — the basis for
 * measuring K and for "my tree" (docs/growth-plan.md).
 *
 * @returns {string | undefined} undefined drops the field from the JSON body
 */
export function invitedBy() {
  try {
    const id = localStorage.getItem('invitedBy');
    return id && /^\d{1,12}$/.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
}
