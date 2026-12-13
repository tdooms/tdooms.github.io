<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity'
  import { goto, route } from '$lib/navigation.svelte'
  import { format } from 'echarts/core'
  import type { CallbackDataParams } from 'echarts/types/dist/shared'
  import { bindChart } from '../chart'
  import { padId } from '../data'
  import { theme } from '../theme'
  import type { Composite } from '../types'

  type OverviewValue = [
    x: number,
    y: number,
    support: number,
    id: number,
    density: number,
    rank: number,
    importance: number,
    label: string,
  ]

  let {
    composites,
    labelOf = {},
  }: {
    composites: Composite[]
    labelOf?: Record<number, string>
  } = $props()
  const narrow = new MediaQuery('(max-width: 1023px)')
  let node: HTMLDivElement
  let chart = $state<ReturnType<typeof bindChart> | null>(null)

  $effect(() => {
    const c = (chart = bindChart(node))
    c.on('click', (params) => {
      const p = params as CallbackDataParams
      if (p.componentType !== 'series' || !Array.isArray(p.value) || p.value.length !== 8) return
      const value = p.value as OverviewValue
      const url = route.url
      url.searchParams.set('composite', padId(value[3]))
      goto(url)
    })
    return () => {
      c.dispose()
      chart = null
    }
  })

  const points = $derived.by(() => {
    // Normalise importance so a uniform composite contributes 1.0 (`× uniform`
    // in the tooltip). Backend ships values that sum to 1 across composites,
    // so multiplying by m gives mean = 1.
    const m = composites.length
    // Each datum is one composite; ECharts indexes by ``value[0..]`` in the
    // tooltip formatter, so the order here matches the reads below.
    const data = composites.map((c) => ({
      value: [
        c.umap[0],
        c.umap[1],
        c.support,
        c.id,
        c.density,
        c.rank,
        c.importance * m,
        labelOf[c.id] ?? '',
      ] satisfies OverviewValue,
      name: String(c.id),
    }))
    // Importance is heavy-tailed: sqrt compresses the long tail; modest
    // amplitude so dots stay readable rather than showy.
    const impMax = Math.max(...data.map((d) => d.value[6]))
    return { data, impMax }
  })

  $effect(() => {
    const c = chart
    if (!c) return
    const t = $theme
    const { data, impMax } = points
    const scale = narrow.current ? 0.52 : 0.76
    const symSize = (val: OverviewValue) => scale * (2.4 + 7.2 * Math.sqrt(val[6] / impMax))
    c.set({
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
        // Default trigger ("item") yields one datum at a time. The
        // ``value`` array layout matches ``data.value`` above; cast once.
        formatter: (params) => {
          const p = Array.isArray(params) ? params[0] : params
          if (!p || !Array.isArray(p.value) || p.value.length !== 8) return ''
          const v = p.value as OverviewValue
          // Curated description as the headline; fall back to the composite ID
          // when no label exists (--picks-only runs, missing entries).
          const heading = format.encodeHTML(v[7] || `composite ${padId(v[3])}`)
          // Importance reads ``1.23×`` (mean-normalised) — the exact format
          // the InfoBar stat bar uses, so the two surfaces agree.
          return (
            `<b>${heading}</b> <span style="color:${t.muted}">${padId(v[3])}</span><br>` +
            `<span style="color:${t.muted}">density</span> ${v[4].toFixed(2)}<br>` +
            `<span style="color:${t.muted}">rank</span> ${v[5].toFixed(2)}<br>` +
            `<span style="color:${t.muted}">support</span> ${v[2]}<br>` +
            `<span style="color:${t.muted}">importance</span> ${v[6].toFixed(2)}×`
          )
        },
      },
      // UMAP axes are dimensionless — the absolute coordinates carry no
      // meaning, only relative neighbourhoods do. Hiding labels/lines/ticks
      // keeps the chart purely about the layout. The grid supplies padding.
      xAxis: {
        type: 'value',
        min: 'dataMin',
        max: 'dataMax',
        show: false,
      },
      yAxis: {
        type: 'value',
        min: 'dataMin',
        max: 'dataMax',
        show: false,
      },
      visualMap: {
        type: 'continuous',
        dimension: 5, // value[5] = rank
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
          data,
          symbolSize: symSize,
          itemStyle: { opacity: 0.86 },
          emphasis: {
            focus: 'self',
            scale: 1.6,
            itemStyle: { opacity: 1, borderColor: t.baseContent, borderWidth: 1 },
          },
          progressive: 1000,
        },
      ],
    })
  })
</script>

<div
  bind:this={node}
  role="img"
  aria-label="UMAP overview of {composites.length} composites. Nearby points have similar eigenvalue fingerprints; colour shows effective rank and point size shows importance. Browse or search Results to open a composite."
  class="h-full w-full"
></div>
