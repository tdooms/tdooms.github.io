<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity'
  import { goto } from './lib/navigation.svelte'
  import { format } from 'echarts/core'
  import { chart } from './lib/chart.svelte'
  import { padId } from './lib/data'
  import { theme } from './lib/theme'
  import type { Composite } from './lib/types'

  let { composites, labels }: { composites: Composite[]; labels: Record<number, string> } = $props()
  const narrow = new MediaQuery('(max-width: 1023px)')
  const points = $derived(
    composites.map(({ id, umap, rank, importance }) => ({
      name: String(id),
      value: [...umap, rank, importance],
    })),
  )
  const maximum = $derived(Math.max(...composites.map((c) => c.importance)))
  const axis = { type: 'value', min: 'dataMin', max: 'dataMax', show: false } as const

  function select(index: number) {
    const url = new URL(location.href)
    url.searchParams.set('composite', padId(composites[index]!.id))
    goto(url)
  }

  const render = chart(() => {
    const t = $theme
    const scale = narrow.current ? 0.52 : 0.76
    const size = (value: number[]) => scale * (2.4 + 7.2 * Math.sqrt(value[3]! / maximum))
    return {
      backgroundColor: 'transparent',
      animationDuration: 350,
      grid: { left: 16, right: 16, top: 20, bottom: 84, containLabel: false },
      tooltip: {
        // Stay above the point; clamp at plot edges instead of swapping sides.
        position: 'top',
        confine: true,
        className: 'atlas-point-tooltip',
        extraCssText:
          'width: 18rem; max-width: calc(100vw - 2rem); white-space: normal; overflow-wrap: anywhere;',
        backgroundColor: t.base200,
        borderColor: t.base300,
        textStyle: { color: t.baseContent, fontSize: 12 },
        padding: [8, 12],
        formatter: (params) => {
          const point = Array.isArray(params) ? params[0] : params
          const row = point && composites[point.dataIndex]
          if (!row) return ''
          const id = padId(row.id)
          const heading = format.encodeHTML(labels[row.id] || `composite ${id}`)
          // Importance sums to one. Display it relative to the uniform baseline.
          const importance = row.importance * composites.length
          return (
            `<b>${heading}</b> <span style="color:${t.muted}">${id}</span><br>` +
            `<span style="color:${t.muted}">density</span> ${row.density.toFixed(2)}<br>` +
            `<span style="color:${t.muted}">rank</span> ${row.rank.toFixed(2)}<br>` +
            `<span style="color:${t.muted}">support</span> ${row.support}<br>` +
            `<span style="color:${t.muted}">importance</span> ${importance.toFixed(2)}×`
          )
        },
      },
      xAxis: axis,
      yAxis: axis,
      visualMap: {
        type: 'continuous',
        dimension: 2, // [x, y, rank, importance]
        // 98% of this model's ranks are below 5. Keep the long tail visible
        // at the upper stop and the original values in the point tooltips.
        min: 1,
        max: 5,
        formatter: (value: unknown) =>
          Number(value) >= 5 ? '5+' : String(Math.round(Number(value) * 100) / 100),
        bottom: 12,
        left: 'center',
        calculable: true,
        orient: 'horizontal',
        itemWidth: 14,
        itemHeight: 224,
        textStyle: { fontSize: 12, color: t.muted },
        text: ['', 'rank'],
        inRange: { color: t.rankColors },
      },
      series: [
        {
          type: 'scatter',
          data: points,
          symbolSize: size,
          itemStyle: { opacity: 0.86 },
          emphasis: {
            focus: 'self',
            scale: 1.6,
            itemStyle: { opacity: 1, borderColor: t.baseContent, borderWidth: 1 },
          },
          progressive: 1000,
        },
      ],
    }
  }, select)
</script>

<div
  {@attach render}
  role="img"
  aria-label="UMAP overview of {composites.length} composites. Nearby points have similar eigenvalue fingerprints; colour shows effective rank and point size shows importance. Browse or search Results to open a composite."
  class="h-full w-full"
></div>
