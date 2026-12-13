<script lang="ts">
  import type { Selection } from './lib/types'
  import { topSpectrum } from './lib/stats'
  import Histogram from './Histogram.svelte'
  import Spectrum from './Spectrum.svelte'
  import TopActivations from './TopActivations.svelte'
  import CompositeStats from './CompositeStats.svelte'

  let { data, axes }: { data: Selection; axes: boolean } = $props()
  const meta = $derived(data.meta)
  const label = $derived(data.labels[meta.latent_id])
  const spectrum = $derived(topSpectrum(meta.eigvals))
</script>

<header class="border-base-200 border-b pb-3">
  <p class="text-primary mb-1 font-mono text-[11px] tracking-wider uppercase">
    latent {meta.latent_id}
  </p>
  <h2 title={label} class="truncate font-[Georgia,serif] text-2xl leading-tight tracking-tight">
    {label ?? 'Unlabelled latent'}
  </h2>
</header>

<div class="xl:hidden">
  <CompositeStats {data} />
</div>

<div class="grid grid-cols-2 gap-5 xl:contents">
  <section>
    <h3>Firing distribution</h3>
    <div class="h-[clamp(8rem,16vh,9.5rem)]">
      <Histogram {...meta.histogram} />
    </div>
  </section>

  <section>
    <h3>Eigenvalue spectrum <span>Top {spectrum.values.length}</span></h3>
    <div class="h-[clamp(7rem,14vh,8.5rem)] xl:h-[clamp(6.5rem,13vh,8rem)]">
      <Spectrum {...spectrum} {axes} />
    </div>
  </section>
</div>
<section>
  <h3>Top activations <span>Relative</span></h3>
  <TopActivations points={data.points} />
</section>

<style>
  h3 {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.4rem;
    font-size: 0.8125rem;
    font-weight: 600;
  }
  h3 span {
    color: var(--muted);
    font-size: 0.75rem;
    font-weight: 400;
  }
</style>
