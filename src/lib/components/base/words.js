/** `fill('{n} ענו', { n: 3 })`. @param {string} text @param {Record<string, string | number>} values */
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => String(values[k] ?? m));

/** 1234 → 1,234. */
export const num = (/** @type {number} */ n) => n.toLocaleString('he-IL');
