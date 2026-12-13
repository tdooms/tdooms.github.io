<script lang="ts">
  import type { PointsData } from './lib/types'

  let { points, index }: { points: PointsData; index: number } = $props()

  const positive = $derived(points.activation[index]! >= 0)

  // Token boundaries can fall inside a word. Rejoin the window exactly, then
  // highlight just the centre token without adding spaces around it.
  const text = $derived.by(() => {
    const { context, contextLength, vocab } = points
    const start = index * contextLength
    const tokens = Array.from(context.subarray(start, start + contextLength), (id) =>
      vocab[id]!.replace(/[\r\n]+/g, '⏎'),
    )
    const centre = contextLength >> 1
    const token = tokens[centre]!
    const focus = token.trimStart() || token
    return {
      before:
        tokens.slice(0, centre).join('').trimStart() + token.slice(0, token.length - focus.length),
      focus,
      after: tokens.slice(centre + 1).join(''),
    }
  })
</script>

<!-- Shrink the longer side first. The prefix clips from the left so that
     the words nearest the activation stay in view. -->
<span
  title={text.before + text.focus + text.after}
  class="text-base-content/80 grid min-w-0 grid-cols-[minmax(0,max-content)_max-content_minmax(0,max-content)] justify-start whitespace-pre"
>
  <span class="overflow-hidden text-ellipsis" dir="rtl">
    <bdi dir="ltr">{text.before}</bdi>
  </span><mark
    class="text-base-content max-w-60 overflow-hidden rounded-xs font-semibold text-ellipsis {positive
      ? 'bg-primary/15'
      : 'bg-secondary/15'}"
  >
    {text.focus}
  </mark><span class="overflow-hidden text-ellipsis">{text.after}</span>
</span>

<style>
  /* Keep trailing spaces next to the token when clipping the prefix from the left. */
  bdi::after {
    content: '\200e';
  }
</style>
