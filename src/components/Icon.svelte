<script lang="ts">
  import type { IconDefinition } from '@fortawesome/free-solid-svg-icons'

  let { icon, class: className }: { icon: IconDefinition; class?: string } = $props()
  let [width, height, , , paths] = $derived(icon.icon)
</script>

<svg
  viewBox="0 0 {width} {height}"
  width="1em"
  height="1em"
  fill="currentColor"
  class={className}
  aria-hidden="true"
>
  {#each Array.isArray(paths) ? paths : [paths] as path}
    <path d={path} />
  {/each}
</svg>
