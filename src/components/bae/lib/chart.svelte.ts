import { init, use } from 'echarts/core'
import { BarChart, ScatterChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, VisualMapContinuousComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts/types/dist/option'

// Register the features used by Overview, Histogram and Spectrum. Importing
// the full ECharts entry also ships every unused chart type and renderer.
use([
  BarChart,
  ScatterChart,
  GridComponent,
  TooltipComponent,
  VisualMapContinuousComponent,
  CanvasRenderer,
])

// Mount one canvas per plot. Merge changes into the existing series to keep
// the selected rank range and hover state through a theme change.
export function chart(options: () => EChartsOption, click?: (index: number) => void) {
  return (node: HTMLElement) => {
    const chart = init(node)
    if (click) chart.on('click', 'series', ({ dataIndex }) => click(dataIndex))
    $effect(() => {
      chart.setOption(options())
    })
    // The observer also fires on initial layout, after init has already sized the chart.
    const ro = new ResizeObserver(() => {
      if (chart.getWidth() !== node.clientWidth || chart.getHeight() !== node.clientHeight) {
        chart.resize()
      }
    })
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () =>
      chart.setOption({
        animation: !motion.matches,
        tooltip: {
          // A tooltip should identify the current mark without drifting from the last one.
          transitionDuration: 0,
          axisPointer: { animation: motion.matches ? false : 'auto' },
        },
      })
    ro.observe(node)
    motion.addEventListener('change', updateMotion)
    updateMotion()
    return () => {
      ro.disconnect()
      motion.removeEventListener('change', updateMotion)
      chart.dispose()
    }
  }
}
