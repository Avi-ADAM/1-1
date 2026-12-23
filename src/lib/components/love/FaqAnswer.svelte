<script>
  // One answer of the FAQ, with the line that points to the sister sites when
  // it has one. Shared by the about page and the agreement's help dialog; the
  // look (colour, spacing around it) is the page's own.
  import { seeParts } from '$lib/content/faq.js';

  /** @type {{ item: import('$lib/content/faq.js').FaqItem }} */
  let { item } = $props();
</script>

<p>{item.a}</p>
{#if item.see}
  <p class="see">
    {#each seeParts(item.see) as part, i (i)}{#if typeof part === 'string'}{part}{:else}<a
          href={part.href}
          target="_blank"
          rel="noopener"><bdi dir="ltr">{part.name}</bdi></a
        >{/if}{/each}
  </p>
{/if}

<style>
  p {
    margin: 0;
  }
  .see {
    margin-top: 0.6em;
    opacity: 0.9;
  }
  a {
    color: inherit;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
