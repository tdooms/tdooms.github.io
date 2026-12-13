<script lang="ts">
  import type { Snippet } from 'svelte'
  import { href, route } from './lib/navigation.svelte'
  import HoverCard from './HoverCard.svelte'

  let {
    items,
    title,
    label,
    tip,
  }: {
    items: { id: number; label: string; value: number | undefined }[]
    title: string
    label: string
    tip: Snippet
  } = $props()
</script>

<aside class="flex min-h-0 flex-1 flex-col" aria-label={title}>
  <header class="flex items-baseline justify-between px-4 pt-4 pb-2">
    <span class="font-[Georgia,serif] text-xl tracking-tight">{title}</span>
    <HoverCard side="bottom" align="end" width="w-64" {tip}>
      <span
        class="text-base-content/70 border-base-content/20 border-b border-dotted font-mono text-[10px] tracking-wider uppercase"
      >
        {label}
      </span>
    </HoverCard>
  </header>
  <ul class="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
    {#each items as c}
      <li
        class={items.length > 20
          ? '[contain-intrinsic-size:auto_44px] [content-visibility:auto]'
          : ''}
      >
        <a
          href={href(c.id)}
          data-astro-prefetch="false"
          class="group hover:bg-base-200/70 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2 py-2.5 transition-colors duration-100 focus-visible:-outline-offset-2"
        >
          <span
            title={c.label}
            class="text-base-content/85 group-hover:text-primary truncate text-sm leading-snug"
          >
            {c.label}
          </span>
          {#if c.value !== undefined}
            <span
              class="shrink-0 font-mono text-xs tabular-nums
                         {c.value < 0 ? 'text-secondary/85' : 'text-base-content/70'}"
            >
              {c.value >= 0 ? c.value.toFixed(2) : `−${(-c.value).toFixed(2)}`}
            </span>
          {/if}
        </a>
      </li>
    {:else}
      <li class="text-base-content/70 px-2 py-3 text-sm">
        {route.id ? 'No related latents.' : 'Try a shorter search.'}
      </li>
    {/each}
  </ul>
</aside>
