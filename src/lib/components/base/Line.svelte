<script>
  // One line of the base. A word that can be touched is a button; a change
  // someone offers stands in its place, marked.
  /**
   * @typedef {Object} Props
   * @property {ReturnType<typeof import('$lib/func/amanaBase.js').lineOf>} line
   * @property {string} [name] what stands in the name's place
   * @property {((word: string) => void) | null} [touch]
   * @property {import('svelte').Snippet} [slot] the name's place, when it is a field
   */
  /** @type {Props} */
  let { line, name = '', touch = null, slot } = $props();
</script>

{#each line as p, i (i)}{#if p.s}{#if slot}{@render slot()}{:else}{name}{/if}{:else if p.mark === 'new'}<ins>{p.t}</ins>{:else if p.mark === 'out'}<del
      >{p.t}</del
    >{:else if p.w && touch}<button type="button" class="word" onclick={() => touch?.(/** @type {string} */ (p.w))}>{p.t}</button
    >{:else}{p.t}{/if}{/each}

<style>
  ins {
    text-decoration: none;
    background: #b0004b;
    color: #fff;
    border-radius: 6px;
    padding: 0 6px;
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
  }
  del {
    opacity: 0.7;
    text-decoration: line-through 2px #b0004b;
  }
  .word {
    border: 0;
    background: #f3dfb2;
    color: inherit;
    border-radius: 7px;
    padding: 0 6px;
    margin: 2px 0;
    min-height: 36px;
    font: inherit;
    line-height: 1.35;
    cursor: pointer;
  }
  .word:hover {
    background: #ecd093;
  }
</style>
