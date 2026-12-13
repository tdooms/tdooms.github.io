<script lang="ts">
  import { chart } from './lib/chart.svelte'
  import { adaptive } from './lib/format'
  import { theme } from './lib/theme'

  let { values, labels, axes }: { values: number[]; labels: (string | null)[]; axes: boolean } =
    $props()
  const render = chart(() => {
    const t = $theme
    // Tick labels: same adaptive precision as elsewhere, with an explicit "0"
    // snap so the central zero line reads cleanly instead of "0.00".
    const tickLabel = (v: number) => (v === 0 ? '0' : adaptive(v))
    return {
      backgroundColor: 'transparent',
      animationDuration: 250,
      grid: { left: 46, right: 18, top: axes ? 18 : 8, bottom: axes ? 18 : 8 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: t.base200,
        borderColor: t.base300,
        textStyle: { color: t.baseContent, fontSize: 12 },
        // ``trigger: "axis"`` always yields an array of per-series datums.
        // Same adaptive precision as the tick labels — values are normalised
        // to |λ|max = 1, so this reads 2 dp for most bars and exponential for
        // the tail.
        formatter: (params) => {
          const p = Array.isArray(params) ? params[0] : params
          if (!p || typeof p.value !== 'number') return ''
          return `λ<sub>${p.dataIndex}</sub> = ${adaptive(p.value)}`
        },
      },
      xAxis: { type: 'category', show: false, data: values.map((_, i) => i) },
      yAxis: {
        type: 'value',
        // Symmetric range so the zero line sits in the middle and positive /
        // negative bars get equal visual weight. ECharts accepts min/max as
        // functions over the data extent.
        min: ({ min, max }) => -Math.max(Math.abs(min), Math.abs(max)),
        max: ({ min, max }) => Math.max(Math.abs(min), Math.abs(max)),
        splitNumber: 4,
        axisLabel: { fontSize: 11, color: t.faint, formatter: tickLabel, hideOverlap: true },
        splitLine: { lineStyle: { color: t.base200 } },
      },
      series: [
        {
          type: 'bar',
          data: values.map((v, i) => ({
            value: v,
            itemStyle: { color: v >= 0 ? t.primary : t.secondary },
            label:
              axes && labels[i]
                ? {
                    show: true,
                    position: v >= 0 ? 'top' : 'bottom',
                    formatter: labels[i],
                    color: t.baseContent,
                    fontSize: 11,
                    fontWeight: 600,
                    distance: 4,
                  }
                : { show: false },
          })),
          barWidth: '85%',
        },
      ],
    }
  })
</script>

<div
  {@attach render}
  role="img"
  aria-label="Spectrum of {values.length} selected eigenvalues, relative to the largest absolute eigenvalue."
  class="h-full w-full"
></div>

<div class="sr-only">
  <table>
    <caption>Eigenvalue spectrum values, relative to the largest absolute eigenvalue</caption>
    <thead><tr><th>Bar</th><th>Value</th><th>Axis</th></tr></thead>
    <tbody>
      {#each values as value, i}
        <tr><td>{i + 1}</td><td>{value}</td><td>{labels[i] ?? ''}</td></tr>
      {/each}
    </tbody>
  </table>
</div>
