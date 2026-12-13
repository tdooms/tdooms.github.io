<script lang="ts">
  let {
    panels,
    value = $bindable(),
  }: {
    panels: { id: string; label: string }[]
    value: string
  } = $props()
</script>

<div class="border-base-200 flex gap-1 border-b px-3" role="group" aria-label="Atlas panels">
  {#each panels as panel}
    <button
      type="button"
      class="text-base-content/70 hover:bg-base-200 aria-pressed:border-primary aria-pressed:text-primary h-11 flex-1 cursor-pointer border-b-2 border-transparent px-3 text-sm font-semibold"
      aria-pressed={value === panel.id}
      aria-controls={panel.id}
      onclick={() => (value = panel.id)}
    >
      {panel.label}
    </button>
  {/each}
</div>
