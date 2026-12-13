<script lang="ts">
  import { onMount } from 'svelte'
  import { MediaQuery } from 'svelte/reactivity'
  import { route } from './lib/navigation.svelte'
  import { NAME_DISPLAY } from './lib/manifest'
  import CompositeList from './CompositeList.svelte'
  import StatTip from './StatTip.svelte'
  import PanelPicker from './PanelPicker.svelte'

  import type { Index } from './lib/types'

  let { data }: { data: Index } = $props()
  let composites = $derived(data.composites)
  let labels = $derived(data.labels)

  // Each sidebar row carries the latent's Hoyer density alongside its label —
  // 0 = highly selective, 1 = uniform firing. Same column slot the neighbours
  // sidebar uses for cosine similarity, so the two views read the same way.
  const withDensity = (id: number, label: string) => ({
    id,
    label,
    value: data.byId.get(id)?.density,
  })

  // Search query lives in the URL (?q=…), set by the navbar input. Empty → the
  // top-20 latents with cluster annotations by importance. Any text → live
  // substring filter, capped at 200 so the DOM stays small.
  const query = $derived(route.query.trim().toLowerCase())
  const wide = new MediaQuery('(min-width: 1024px)')
  let panel = $state('overview-plot')
  // Let search and the list paint before the chart renderer starts work.
  let ready = $state(false)
  onMount(() => {
    // A single callback still runs before the browser paints the sidebar.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => (ready = true))
    })
    return () => cancelAnimationFrame(frame)
  })
  $effect(() => {
    if (query) panel = 'overview-results'
  })
  let items = $derived.by(() => {
    if (!query) {
      return data.clustered
        .filter((id) => labels[id])
        .sort((a, b) => (data.byId.get(b)?.importance ?? 0) - (data.byId.get(a)?.importance ?? 0))
        .slice(0, 20)
        .map((id) => withDensity(id, labels[id]!))
    }
    const matches = []
    for (const [id, label] of Object.entries(labels)) {
      if (label.toLowerCase().includes(query)) {
        matches.push(withDensity(+id, label))
        if (matches.length >= 200) break
      }
    }
    return matches
  })
  const title = $derived(
    query
      ? `${items.length}${items.length >= 200 ? '+' : ''} ${items.length === 1 ? 'match' : 'matches'}`
      : 'Curated latents',
  )
</script>

<svelte:head><title>Atlas · {NAME_DISPLAY} · overview</title></svelte:head>

{#snippet densityTip()}
  <StatTip label="density" value="Hoyer">
    Hoyer density of the firing values. 0 means a highly selective latent that fires on a sparse
    subset of tokens; 1 means it fires fairly uniformly. Curated picks have cluster annotations
    describing groups of token contexts.
  </StatTip>
{/snippet}

<div class="flex h-full min-h-0 flex-col">
  <!-- Keep the live region mounted even while a tablet shows the plot. -->
  <p role="status" class="sr-only">{query ? title : ''}</p>
  <div class="lg:hidden">
    <PanelPicker
      panels={[
        { id: 'overview-plot', label: 'Plot' },
        { id: 'overview-results', label: 'Results' },
      ]}
      bind:value={panel}
    />
  </div>
  <div
    class="divide-base-200 grid min-h-0 flex-1 grid-cols-1 grid-rows-1 lg:grid-cols-[1fr_20rem] lg:divide-x"
  >
    <section
      id="overview-plot"
      aria-label="Overview plot"
      class="min-h-0 flex-col p-4 lg:p-6 {wide.current || panel === 'overview-plot'
        ? 'flex'
        : 'hidden'}"
    >
      {#if ready && (wide.current || panel === 'overview-plot')}
        {#await import('./Scatter.svelte')}
          <p role="status">Loading the plot…</p>
        {:then { default: Scatter }}
          <Scatter {composites} {labels} />
        {:catch}
          <p role="alert">The plot couldn’t load. Reload the page to try again.</p>
        {/await}
      {/if}
    </section>
    <div
      id="overview-results"
      class="min-h-0 flex-col {wide.current || panel === 'overview-results' ? 'flex' : 'hidden'}"
    >
      {#if wide.current || panel === 'overview-results'}
        <CompositeList {items} {title} label="density" tip={densityTip} />
      {/if}
    </div>
  </div>
</div>
