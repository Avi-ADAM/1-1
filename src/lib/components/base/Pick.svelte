<script>
  // A few answers side by side (or one under the other), one of them chosen. None is chosen in advance.
  /**
   * @typedef {Object} Props
   * @property {[string, string][]} options value, words
   * @property {string | null | undefined} value
   * @property {(value: string) => void} choose
   * @property {string} label
   * @property {boolean} [stack]
   */
  /** @type {Props} */
  let { options, value, choose, label, stack = false } = $props();
</script>

<div class="pick" class:stack role="group" aria-label={label}>
  {#each options as [v, words] (v)}
    <button type="button" aria-pressed={value === v} onclick={() => choose(v)}>{words}</button>
  {/each}
</div>

<style>
  .pick {
    display: flex;
    border: 1px solid #6a5130;
    border-radius: 11px;
    overflow: hidden;
    background: #fff;
  }
  button {
    flex: 1;
    min-height: 48px;
    border: 0;
    background: none;
    color: #2a1708;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  button + button {
    border-inline-start: 1px solid #6a5130;
  }
  button[aria-pressed='true'] {
    background: #2a1708;
    color: #fff6e2;
  }
  .stack {
    display: grid;
    gap: 8px;
    border: 0;
    border-radius: 0;
    background: none;
    overflow: visible;
  }
  .stack button {
    border: 1px solid #6a5130;
    border-radius: 11px;
    background: #fff;
    padding: 8px 14px;
    text-align: start;
  }
  .stack button[aria-pressed='true'] {
    background: #2a1708;
  }
  button:focus-visible {
    outline: 3px solid #c9a550;
    outline-offset: -3px;
  }
</style>
