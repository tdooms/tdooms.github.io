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

<label class="btn btn-ghost swap {className}" aria-label="Toggle dark mode">
  <input bind:this={input} type="checkbox" class="theme-controller" value="dark" />
  <Icon icon={faSun} class="swap-off h-4 w-4" />
  <Icon icon={faMoon} class="swap-on h-4 w-4" />
</label>
