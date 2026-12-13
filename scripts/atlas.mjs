// @ts-check
import { access, readFile, writeFile } from 'node:fs/promises'
import manifest from '../src/components/bae/lib/manifest.json' with { type: 'json' }
import indexFiles from '../src/components/bae/lib/index-files.json' with { type: 'json' }

export const dataOrigin =
  process.env.VITE_DATA_URL ?? 'https://pub-d5f674c4bd644b7d93b17b2b68f31a22.r2.dev'

/** @returns {import('astro').AstroIntegration} */
export function atlas() {
  // Start the viewer and its static dependencies alongside the index on
  // larger screens. Leave chart and composite code on demand.
  /** @type {string[]} */
  let modules = []
  /** @type {import('vite').Plugin} */
  const preload = {
    name: 'atlas-preloads',
    generateBundle(_, bundle) {
      if (this.environment.name !== 'client') return
      for (const chunk of Object.values(bundle)) {
        if (
          chunk.type === 'chunk' &&
          chunk.moduleIds.some((id) => id.endsWith('/components/Explorer.svelte'))
        ) {
          modules = [chunk.fileName, ...chunk.imports]
        }
      }
    },
  }
  return {
    name: 'atlas-index',
    hooks: {
      'astro:config:setup': async ({ command, updateConfig }) => {
        if (command === 'build') updateConfig({ vite: { plugins: [preload] } })
        if (process.env.VITE_DATA_URL !== undefined) return
        // Fail early if the selected model has no checked-in overview.
        for (const file of indexFiles) {
          await access(`public/${manifest.base}/${manifest.name}/${file}`)
        }
        updateConfig({ vite: { define: { 'import.meta.env.VITE_LOCAL_INDEX': 'true' } } })
      },
      'astro:build:done': async ({ dir }) => {
        const page = new URL('bae/index.html', dir)
        const html = await readFile(page, 'utf8')
        const media = html.match(/data-media="([^"]+)"/)?.[1]
        if (media && modules.length) {
          const links = modules
            .map((file) => `<link rel="modulepreload" media="${media}" href="/${file}">`)
            .join('')
          await writeFile(page, html.replace('</head>', links + '</head>'))
        }
      },
    },
  }
}
