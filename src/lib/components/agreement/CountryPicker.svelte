<script>
  // Choosing one's country, or countries: people belong to more than one.
  import Modal from './Modal.svelte';
  import { t } from '$lib/translations';

  /**
   * @typedef {Object} Props
   * @property {boolean} open bindable
   * @property {number[]} ids bindable, in the order they were chosen
   * @property {{ id: number, name: string, en: string }[]} options in display order
   * @property {string} dir
   */

  /** @type {Props} */
  let { open = $bindable(false), ids = $bindable([]), options, dir } = $props();

  let query = $state('');
  let label = $derived($t('love.form.country_placeholder'));
  let chosen = $derived(ids.map((id) => options.find((o) => o.id === id)?.name).filter(Boolean));

  const plain = (/** @type {string} */ s) =>
    s
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f"'׳״]/g, '');
  let found = $derived.by(() => {
    const q = plain(query.trim());
    if (!q) return options;
    return options
      .filter((o) => plain(o.name).includes(q) || plain(o.en).includes(q))
      .sort((a, b) => Number(plain(b.name).startsWith(q)) - Number(plain(a.name).startsWith(q)));
  });

  function toggle(/** @type {number} */ id) {
    ids = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    query = '';
  }
  $effect(() => {
    if (!open) query = '';
  });
</script>

<Modal bind:open {label} {dir}>
  <div class="head">
    <input
      type="search"
      placeholder={label}
      aria-label={label}
      autocomplete="off"
      bind:value={query}
      onkeydown={(e) => {
        if (e.key === 'Enter' && query && found.length) {
          e.preventDefault();
          toggle(found[0].id);
        }
      }}
    />
  </div>
  <ul role="listbox" aria-multiselectable="true" aria-label={label}>
    {#each found as o (o.id)}
      {@const on = ids.includes(o.id)}
      <li role="presentation">
        <button type="button" role="option" aria-selected={on} class:on onclick={() => toggle(o.id)}>
          <span>{o.name}</span>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M12 20.3 4.9 13C2.8 10.8 2.9 7.5 5 5.7c2-1.7 5-1.3 6.6.7L12 7l.4-.6C14 4.4 17 4 19 5.7c2.1 1.8 2.2 5.1.1 7.3z"
            />
          </svg>
        </button>
      </li>
    {/each}
  </ul>
  {#if chosen.length}
    <button class="done" type="button" onclick={() => (open = false)}>✓ {chosen.join(' · ')}</button>
  {/if}
</Modal>

<style>
  .head {
    padding: 14px 58px 10px 16px;
    border-bottom: 1px solid #eadfc8;
  }
  :global([dir='rtl']) .head {
    padding: 14px 16px 10px 58px;
  }
  input {
    width: 100%;
    font: inherit;
    font-size: 18px;
    color: inherit;
    padding: 9px 14px;
    border: 1px solid #cdb988;
    border-radius: 10px;
    background: #fff;
  }
  input:focus-visible {
    outline: 2px solid #b8004e;
    outline-offset: 1px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 6px;
    overflow-y: auto;
    overscroll-behavior: contain;
    flex: 1;
    min-height: 220px;
  }
  li button {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 11px 12px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: inherit;
    font-size: 17px;
    font-family: inherit;
    text-align: start;
    cursor: pointer;
  }
  li button:hover {
    background: #f8efdc;
  }
  li button:focus-visible {
    outline: 2px solid #b8004e;
    outline-offset: -2px;
  }
  li svg {
    flex: none;
    fill: none;
    stroke: #cdb988;
    stroke-width: 1.6;
  }
  li .on {
    font-weight: 700;
  }
  li .on svg {
    fill: #d6005c;
    stroke: #d6005c;
  }
  .done {
    margin: 10px 14px calc(14px + env(safe-area-inset-bottom));
    padding: 13px 18px;
    border: 0;
    border-radius: 12px;
    background: #b8004e;
    color: #fff;
    font-size: 18px;
    font-weight: 700;
    font-family: inherit;
    cursor: pointer;
  }
</style>
