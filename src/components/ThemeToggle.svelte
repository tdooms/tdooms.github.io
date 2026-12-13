<script lang="ts">
  import { faSun, faMoon } from '@fortawesome/free-solid-svg-icons'
  import Icon from './Icon.svelte'

  let { class: className }: { class: string } = $props()
  let input: HTMLInputElement

  // The Atlas toolbar mounts after the document's initial theme restoration.
  $effect(() => {
    input.checked = document.documentElement.dataset.theme === 'dark'
  })
</script>

<label
  class="icon-button has-focus-visible:outline-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 {className}"
  aria-label="Toggle dark mode"
>
  <input
    bind:this={input}
    type="checkbox"
    class="theme-controller peer sr-only"
    aria-label="Toggle dark mode"
  />
  <Icon icon={faSun} class="size-4 peer-checked:hidden" />
  <Icon icon={faMoon} class="hidden size-4 peer-checked:block" />
</label>
