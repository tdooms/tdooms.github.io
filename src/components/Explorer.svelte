<script lang="ts">
  import { getAbortSignal } from 'svelte'
  import { loadIndex, loadSelection } from './bae/lib/load'
  import { follow, route } from './bae/lib/navigation.svelte'
  import type { Index, Selection } from './bae/lib/types'
  import InfoBar from './bae/InfoBar.svelte'
  import Overview from './bae/Overview.svelte'

  const id = $derived(route.id)
  let index = $state.raw<Index>()
  let data = $state.raw<Selection>()
  let Composite = $state.raw<typeof import('./bae/Composite.svelte').default>()
  let error = $state('')
  let vocab: Record<string, string> | undefined

  function failure(signal: AbortSignal, source: string) {
    return (reason: unknown) => {
      if (!signal.aborted)
        error = `Failed to load ${source}: ${reason instanceof Error ? reason.message : reason}`
    }
  }

  $effect(() => {
    const signal = getAbortSignal()
    loadIndex(signal).then(
      (result) => {
        if (!signal.aborted) index = result
      },
      failure(signal, 'atlas data'),
    )
  })

  // A new selection aborts the previous request. Editing the search alone
  // leaves both the current points and the camera intact.
  $effect(() => {
    if (!index) return
    data = undefined
    error = ''
    if (!id) return
    const number = Number(id)
    const composite = index.byId.get(number)
    if (!/^\d+$/.test(id) || !Number.isSafeInteger(number) || !composite) {
      error = `Failed to load composite ${id}: Unknown composite ID`
      return
    }
    const signal = getAbortSignal()
    Promise.all([
      import('./bae/Composite.svelte'),
      loadSelection(index, composite, signal, vocab),
    ]).then(
      ([view, result]) => {
        if (signal.aborted) return
        Composite = view.default
        vocab = result.points.vocab
        data = result
      },
      failure(signal, `composite ${id}`),
    )
  })

  let heading: HTMLHeadingElement
  let previous = route.id
  let pending = false
  const description = $derived(
    data
      ? `Composite ${data.meta.latent_id}: ${data.labels[data.meta.latent_id] ?? 'no description'}`
      : 'Overview',
  )

  $effect(() => {
    if (id !== previous) {
      previous = id
      pending = true
    }
    const ready = !id || data?.composite.id === Number(id)
    if (!pending || !ready) return
    // Native page navigation resets the reading position. Atlas replaces only
    // its view, so restore that position once the selected data has arrived.
    // Typing while a request is in flight must keep the search field focused.
    // Back may restore native fragment focus after the popstate microtasks.
    const frame = requestAnimationFrame(() => {
      pending = false
      const focused = document.activeElement
      if (
        focused instanceof HTMLElement &&
        (focused.matches('input, textarea, select') || focused.isContentEditable)
      )
        return
      heading.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  })
</script>

<svelte:document onclick={follow} />

<a
  href="#main-content"
  class="focus:bg-primary focus:text-primary-content sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:px-4 focus:py-2"
>
  Skip to content
</a>
<InfoBar {data} />
<main id="main-content" class="min-h-0 flex-1">
  <h1 bind:this={heading} tabindex="-1" aria-describedby="atlas-selection" class="sr-only">
    Atlas
  </h1>
  <span id="atlas-selection" hidden>{description}</span>

  {#if error}
    <div class="p-6">
      <div
        class="border-primary/40 bg-primary/10 text-base-content rounded-lg border p-4"
        role="alert"
      >
        {error}
      </div>
    </div>
  {:else if id && data && Composite}
    <Composite {data} />
  {:else if index && !id}
    <Overview data={index} />
  {:else if id}
    <span class="sr-only" role="status">Loading composite</span>
    <div
      class="divide-base-200 grid h-full grid-cols-[1fr] grid-rows-1 divide-x xl:grid-cols-[24rem_1fr_20rem]"
      aria-busy="true"
    >
      <aside class="hidden min-h-0 flex-col gap-4 p-6 xl:flex">
        <div class="loading-block h-6 w-2/3"></div>
        <div class="loading-block h-24"></div>
        <div class="loading-block h-40"></div>
        <div class="loading-block h-32"></div>
      </aside>
      <section class="bg-base-100 relative">
        <div class="loading-block absolute inset-3"></div>
      </section>
      <aside class="hidden min-h-0 flex-col gap-2 p-4 xl:flex">
        {#each Array(10) as _, i (i)}
          <div class="loading-block h-8"></div>
        {/each}
      </aside>
    </div>
  {:else}
    <span class="sr-only" role="status">Loading Atlas</span>
    <div
      class="divide-base-200 grid h-full grid-cols-[1fr] grid-rows-1 divide-x lg:grid-cols-[1fr_20rem]"
      aria-busy="true"
    >
      <section class="flex min-h-0 flex-col gap-4 p-6">
        <div class="loading-block flex-1"></div>
      </section>
      <aside class="hidden min-h-0 flex-col gap-2 overflow-hidden p-4 lg:flex">
        {#each Array(12) as _, i (i)}
          <div class="loading-block h-8"></div>
        {/each}
      </aside>
    </div>
  {/if}
</main>
