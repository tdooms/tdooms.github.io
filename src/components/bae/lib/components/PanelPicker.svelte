<script lang="ts">
  let {
    panels,
    value = $bindable(),
  }: {
    panels: { id: string; label: string }[]
    value: string
  } = $props()
</script>

<div class="border-base-200 flex gap-1 border-b p-2" role="group" aria-label="Atlas panels">
  {#each panels as panel}
    <button
      type="button"
      class="text-base-content/70 hover:bg-base-200 aria-pressed:bg-base-200 aria-pressed:text-base-content h-8 flex-1 cursor-pointer rounded px-3 text-xs font-semibold"
      aria-pressed={value === panel.id}
      aria-controls={panel.id}
      onclick={() => (value = panel.id)}
    >
      {panel.label}
    </button>
  {/each}
</div>
