/**
 * What people search for, once, independent of language.
 *
 * Each concept is an intent a reader may type into a search box or ask a
 * chatbot. A language does not translate these — it lists, in its own
 * `translations/<code>/seo.json`, the phrases its speakers actually use for
 * each one (found with Google Autocomplete / Trends in that language), plus
 * any terms only that language has (`local`). See docs/seo-plan.md and the
 * `seo-locale` skill in .claude/skills.
 *
 * Plain JS with no Vite-only imports, so scripts/seo-check.js can read it too.
 */

/**
 * @typedef {Object} Concept
 * @property {string} id
 * @property {string} en  What the intent is, in English, for whoever researches a language.
 */

/** @type {Concept[]} */
export const CONCEPTS = [
  { id: 'peace_declaration', en: 'a declaration / charter / covenant for peace one can join' },
  { id: 'nonviolence_pledge', en: 'a personal pledge or commitment to non-violence' },
  { id: 'world_peace_petition', en: 'a petition for world peace to sign online' },
  { id: 'sign_for_peace', en: 'to sign / add your name for peace' },
  { id: 'how_to_help_peace', en: 'what can I (an ordinary person) do for world peace' },
  { id: 'non_coercion', en: 'freedom from coercion; non-aggression; liberty and security' },
  { id: 'peace_movement', en: 'a global grassroots peace movement to join' },
  { id: 'peace_map', en: 'a live map of people who agreed to peace' },
  { id: 'peace_quotes', en: 'quotes / sayings about peace, in many languages' }
];

export const CONCEPT_IDS = CONCEPTS.map((c) => c.id);

/**
 * The concepts each page targets, most important first. A page's title and
 * description in `seo.json` should carry a phrase of its first concept.
 *
 * @type {Record<string, string[]>}
 */
export const PAGE_CONCEPTS = {
  '/': ['peace_declaration', 'how_to_help_peace', 'non_coercion', 'peace_movement'],
  '/hascama': ['sign_for_peace', 'nonviolence_pledge', 'world_peace_petition'],
  '/love': ['peace_map', 'peace_movement'],
  '/quotes': ['peace_quotes'],
  '/home': ['peace_movement', 'how_to_help_peace']
};

/** Rough limits past which Google truncates a result. */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;
