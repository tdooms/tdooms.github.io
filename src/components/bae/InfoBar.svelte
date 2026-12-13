<script lang="ts">
  import { filter, goto, href, route } from './lib/navigation.svelte'
  import { AE_CONFIG, BASE, BASE_DISPLAY, MODEL, NAME_DISPLAY } from './lib/manifest'
  import { compact } from './lib/format'
  import CompositeStats from './CompositeStats.svelte'
  import type { Selection } from './lib/types'
  import HoverCard from './HoverCard.svelte'
  import HoverHeader from './HoverHeader.svelte'
  import StatTip from './StatTip.svelte'
  import Mark from '@/components/Mark.svelte'
  import ThemeToggle from '@/components/ThemeToggle.svelte'

  let { data }: { data: Selection | undefined } = $props()

  // Two breadcrumb hovers, divided by concern:
  //   * model — what we're hooking *into* (HF facts: depth, width, vocab, ctx)
  //   * AE    — what was trained on top (kind / latent count / hoyer)
  const model: [string, string | number][] = [
    ['layers', MODEL.layers],
    ['d_model', MODEL.d_model],
    ['vocab', compact(MODEL.vocab)],
    ['ctx', compact(MODEL.ctx)],
  ]
  const encoder: [string, string | number][] = [
    ['kind', AE_CONFIG.kind],
    ['hook', `${AE_CONFIG.hook} · layer ${AE_CONFIG.layer}`],
    ['latents', AE_CONFIG.d_latent],
    ['hoyer', AE_CONFIG.hoyer],
  ]

  // Search lives in the URL (?q=…) so it survives navigation and back/forward.
  // The landing page reads the same param to filter its sidebar; on
  // a composite typing updates the local URL and Enter opens the overview.
  let query = $derived(route.query)
  let input = $state<HTMLInputElement>()
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && route.id) {
      goto(href())
    } else if (e.key === 'Escape') {
      filter('')
      input?.blur()
    }
  }

  function shortcut(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      input?.focus()
      input?.select()
    }
  }
</script>

<svelte:window onkeydown={shortcut} />

{#snippet config(entries: [string, string | number][])}
  <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
    {#each entries as [k, v]}
      <dt class="text-base-content/70 tracking-wider uppercase">{k}</dt>
      <dd class="text-base-content/85 text-right font-mono tabular-nums">{v}</dd>
    {/each}
  </dl>
{/snippet}

<!-- Keep the home link, active ID and search available on tablets. Add the
     full breadcrumb and statistics only when their groups fit beside search. -->
<header
  class="border-base-200 bg-base-100 flex h-14 items-center justify-between gap-2 border-b pl-2 sm:gap-4 sm:pl-3"
>
  <nav aria-label="breadcrumb" class="flex shrink-0 items-center gap-3">
    <div class="flex items-center">
      <a href="/" class="icon-button text-secondary" aria-label="Home">
        <Mark />
      </a>
      <span class="ml-2 font-[Georgia,serif] text-2xl tracking-tight">
        {#if route.id}
          <a
            href={href()}
            class="text-secondary hover:text-primary inline-flex min-h-11 items-center decoration-1 underline-offset-4 hover:underline"
            aria-label={query.trim() ? 'Atlas search results' : 'Atlas overview'}
            title={query.trim() ? 'Back to results' : 'Atlas overview'}
          >
            Atlas
          </a>
        {:else}
          Atlas
        {/if}
      </span>
    </div>
    <div class="text-base-content/70 flex min-w-0 items-baseline gap-2.5 font-mono text-xs">
      <div class="hidden items-baseline gap-2.5 whitespace-nowrap sm:flex">
        <HoverCard side="bottom" align="start">
          <span>{BASE_DISPLAY}</span>
          {#snippet tip()}
            <HoverHeader label="model" code={BASE} />
            {@render config(model)}
          {/snippet}
        </HoverCard>
        <span class="text-base-content/20" aria-hidden="true">/</span>
        <HoverCard side="bottom" align="start">
          <span>{NAME_DISPLAY}</span>
          {#snippet tip()}
            <HoverHeader label="autoencoder" code={NAME_DISPLAY} />
            {@render config(encoder)}
          {/snippet}
        </HoverCard>
      </div>
      {#if data}
        {@const compositeId = String(data.meta.latent_id)}
        <span class="text-base-content/20 hidden sm:inline" aria-hidden="true">/</span>
        <HoverCard side="bottom" align="start">
          <span class="text-primary font-semibold">{compositeId}</span>
          {#snippet tip()}
            <StatTip label="composite" value={compositeId}>
              The active composite. Each composite is a matrix B that combines encoder latents in
              pairs (so the response is quadratic in the input). This page shows B's
              eigendecomposition: which directions the composite responds to most strongly.
            </StatTip>
          {/snippet}
        </HoverCard>
      {/if}
    </div>
  </nav>

  {#if data}
    <div class="hidden xl:block">
      <CompositeStats {data} compact />
    </div>
  {/if}

  <!-- At md and above, this group aligns with the 20rem results sidebar. -->
  <div class="flex w-56 min-w-0 items-center gap-2 pr-3 sm:w-64 md:w-80">
    <label
      class="border-base-200 bg-base-200/60 focus-within:bg-base-100 focus-within:outline-primary flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border px-2 text-base focus-within:outline-2 sm:px-3 sm:text-sm"
    >
      <svg
        class="h-4 w-4 opacity-60"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        bind:this={input}
        value={query}
        oninput={(event) => filter(event.currentTarget.value)}
        onkeydown={onKey}
        type="search"
        class="h-full min-w-0 flex-1 outline-none"
        placeholder="Search"
        aria-label="search composite descriptions"
      />
      <kbd class="hidden lg:inline-flex" aria-hidden="true">
        {navigator.platform.startsWith('Mac') ? '⌘ K' : 'Ctrl K'}
      </kbd>
    </label>
    <ThemeToggle class="border-base-content/20 text-base-content size-9 rounded-full border" />
  </div>
</header>
