<script>
  // A native <dialog>: focus trap, Escape and the inert page behind it come
  // with the element. A sheet from below on a phone, a panel on a wide screen.

  /**
   * @typedef {Object} Props
   * @property {boolean} open bindable
   * @property {string} label
   * @property {string} [dir]
   * @property {boolean} [dark]
   * @property {import('svelte').Snippet} children
   */

  /** @type {Props} */
  let { open = $bindable(false), label, dir = undefined, dark = false, children } = $props();

  /** @type {HTMLDialogElement | undefined} */
  let el = $state();

  // `open` alone decides: every way of closing it goes through here, so the
  // page behind always gets its scrolling back.
  $effect(() => {
    if (!el || !open) return;
    const dialog = el;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      if (dialog.open) dialog.close();
    };
  });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
  bind:this={el}
  class:dark
  aria-label={label}
  {dir}
  oncancel={(e) => {
    e.preventDefault();
    open = false;
  }}
  onclose={() => (open = false)}
  onclick={(e) => {
    if (e.target === el) open = false;
  }}
>
  {#if open}
    <div class="body">
      <button class="x" type="button" aria-label="×" onclick={() => (open = false)}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
      <div class="inner">{@render children()}</div>
    </div>
  {/if}
</dialog>

<style>
  dialog {
    border: 0;
    padding: 0;
    margin: auto;
    width: min(94vw, 460px);
    max-width: none;
    max-height: min(86vh, 720px);
    max-height: min(86dvh, 720px);
    border-radius: 18px;
    background: #fffdf8;
    color: #22150a;
    box-shadow: 0 30px 80px rgba(8, 2, 20, 0.5);
    overflow: hidden;
  }
  dialog.dark {
    width: min(94vw, 820px);
    background: #0d0d1e;
    color: #f3ecdf;
  }
  .inner {
    display: contents;
  }
  .dark .inner {
    display: block;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: rgba(12, 6, 25, 0.6);
    backdrop-filter: blur(3px);
  }
  .body {
    position: relative;
    max-height: inherit;
    display: flex;
    flex-direction: column;
  }
  .x {
    position: absolute;
    inset-block-start: 10px;
    inset-inline-end: 10px;
    z-index: 9100;
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .x:hover {
    background: rgba(128, 100, 60, 0.18);
  }
  @media (max-width: 640px) {
    dialog:not(.dark) {
      width: 100vw;
      margin: auto 0 0;
      border-radius: 20px 20px 0 0;
      height: 82vh;
      height: 82dvh;
    }
    dialog:not(.dark) .body {
      height: 100%;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    dialog[open] {
      animation: up 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    @keyframes up {
      from {
        transform: translateY(36px);
        opacity: 0;
      }
    }
  }
</style>
