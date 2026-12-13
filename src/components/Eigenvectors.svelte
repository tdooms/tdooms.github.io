<script lang="ts">
  // Eigenvector browser for the bilinear-MLPs paper: picks one of nine
  // regularization regimes (3 categories × 3 intensities) and one of the top-5
  // positive/negative eigenvectors, then shows the matching pre-rendered SVG
  // from /public/eigenvectors/<model>/<pos|neg><n>.svg. Selection is mirrored
  // into ?model= and ?index= so views are shareable and survive back/forward.
  type ModelType = `${'noise' | 'translate' | 'rotate'}-${'light' | 'medium' | 'strong'}`

  interface Intensity {
    value: 'light' | 'medium' | 'strong'
    label: string
  }

  interface Category {
    label: string
    prefix: 'noise' | 'translate' | 'rotate'
  }

  let index = $state(1)
  let model = $state<ModelType>('noise-strong')

  const isModelActive = (category: Category, intensity: Intensity): boolean =>
    model === `${category.prefix}-${intensity.value}`

  const updateURL = () => {
    const url = new URL(window.location.href)
    url.searchParams.set('model', model)
    url.searchParams.set('index', index.toString())
    // A selection updates this page's shareable URL. Keep Astro's history
    // index and scroll position so leaving the page and returning still works.
    window.history.replaceState(window.history.state, '', url)
  }

  const setIndex = (i: number) => {
    index = i
    updateURL()
  }

  const setModel = (category: Category, intensity: Intensity) => {
    model = `${category.prefix}-${intensity.value}` as ModelType
    updateURL()
  }

  const intensities: Intensity[] = [
    { value: 'light', label: 'Light' },
    { value: 'medium', label: 'Medium' },
    { value: 'strong', label: 'Strong' },
  ]

  const categories: Category[] = [
    { label: 'Input Noise', prefix: 'noise' },
    { label: 'Translation', prefix: 'translate' },
    { label: 'Rotation', prefix: 'rotate' },
  ]

  // Every valid `?model=` value — used to reject malformed URLs instead of
  // casting blindly (a bad value would point the <img> at a 404).
  const validModels: string[] = categories.flatMap((c) =>
    intensities.map((i) => `${c.prefix}-${i.value}`),
  )

  const syncFromURL = () => {
    const params = new URLSearchParams(window.location.search)
    const urlIndex = params.get('index')
    const urlModel = params.get('model')
    const parsed = Number(urlIndex)
    // Valid indices are ±1..±5 (sign picks positive vs negative spectrum).
    // Missing or invalid values reset the view rather than retaining old state.
    index = Number.isInteger(parsed) && parsed !== 0 && Math.abs(parsed) <= 5 ? parsed : 1
    model = urlModel && validModels.includes(urlModel) ? (urlModel as ModelType) : 'noise-strong'
  }

  $effect(() => {
    syncFromURL()
    window.addEventListener('popstate', syncFromURL)
    return () => window.removeEventListener('popstate', syncFromURL)
  })
</script>

<section aria-label="Eigenvector browser" class="not-prose flex flex-col gap-6 md:flex-row">
  <ul
    class="bg-base-100 grid w-full shrink-0 grid-cols-3 gap-1 rounded-lg p-4 text-sm leading-[inherit] shadow-md md:flex md:w-56 md:flex-col"
  >
    {#each categories as category (category.prefix)}
      <li class="text-base-content/75 col-span-3 px-3 py-2 font-semibold">
        <span>{category.label}</span>
      </li>
      {#each intensities as intensity (intensity.value)}
        <li>
          <button
            type="button"
            class="hover:bg-base-200 aria-pressed:bg-base-content aria-pressed:text-base-100 w-full cursor-pointer rounded px-2 py-1.5 md:px-3 md:text-left"
            aria-pressed={isModelActive(category, intensity)}
            aria-label={`${category.label}: ${intensity.label}`}
            onclick={() => setModel(category, intensity)}
          >
            {intensity.label}
          </button>
        </li>
      {/each}
    {/each}
  </ul>

  <div class="min-w-0 flex-1">
    <div class="mb-6 flex flex-wrap items-center justify-center gap-6">
      <h3 class="text-xl font-bold">Positive</h3>
      {#each [1, -1] as sign}
        <div class="bg-base-200 flex rounded-lg p-1 text-sm">
          {#each sign > 0 ? [1, 2, 3, 4, 5] : [5, 4, 3, 2, 1] as i}
            <button
              type="button"
              class="text-base-content/75 hover:text-base-content aria-pressed:bg-base-100 aria-pressed:text-base-content h-10 cursor-pointer rounded px-3 aria-pressed:shadow-sm"
              aria-pressed={index === sign * i}
              aria-label={`${sign > 0 ? 'Positive' : 'Negative'} eigenvector ${i}`}
              onclick={() => setIndex(sign * i)}
            >
              {i}
            </button>
          {/each}
        </div>
      {/each}
      <h3 class="text-xl font-bold">Negative</h3>
    </div>

    <div class="bg-base-100 rounded-lg p-6 shadow-md">
      <img
        src={`/eigenvectors/${model}/${index > 0 ? 'pos' : 'neg'}${Math.abs(index)}.svg`}
        alt={`Eigenvector ${model} index ${index}`}
        class="w-full"
        width="1000"
        height="450"
        loading="lazy"
      />
    </div>
  </div>
</section>
