<script lang="ts">
  import type { PointsData } from './lib/types'
  import Context from './Context.svelte'

  let { points }: { points: PointsData } = $props()

  // Keep only six indices per sign. Ties stay in sample order.
  const limit = 6
  const groups = $derived.by(() => {
    const { activation } = points
    const positive: number[] = []
    const negative: number[] = []
    activation.forEach((value, index) => {
      if (!value) return
      const rows = value > 0 ? positive : negative
      let at = rows.length
      while (at && Math.abs(value) > Math.abs(activation[rows[at - 1]!]!)) at--
      if (at < limit) {
        rows.splice(at, 0, index)
        if (rows.length > limit) rows.pop()
      }
    })
    return [positive, negative]
  })
</script>

{#each groups as rows, sign}
  {#if rows.length}
    <ul
      aria-label={sign ? 'Negative activations' : 'Positive activations'}
      class="border-base-200 text-[13px] leading-[1.4] [&+ul]:mt-2 [&+ul]:border-t [&+ul]:pt-2"
    >
      {#each rows as index}
        <li class="grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-2.5 py-0.75">
          <span
            class="text-right text-xs font-medium tabular-nums {sign
              ? 'text-secondary'
              : 'text-primary'}"
          >
            {sign ? '−' : '+'}{Math.abs(points.activation[index]!).toFixed(2)}
          </span>
          <Context {points} {index} />
        </li>
      {/each}
    </ul>
  {/if}
{/each}
