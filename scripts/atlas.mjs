// @ts-check
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import manifest from '../src/components/bae/lib/manifest.json' with { type: 'json' }
import indexFiles from '../src/components/bae/lib/index-files.json' with { type: 'json' }

export const dataOrigin =
  process.env.VITE_DATA_URL ?? 'https://pub-d5f674c4bd644b7d93b17b2b68f31a22.r2.dev'

// Serve the small, versioned overview alongside the site. Individual latents
// and vocabulary stay on R2. Offline builds fall back to the original URLs.
/** @returns {import('astro').AstroIntegration} */
export function atlas() {
  const prefix = `${manifest.base}/${manifest.name}/`
  /** @type {{file: string, bytes: ArrayBuffer}[]} */
  let files = []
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
      'astro:config:setup': async ({ command, updateConfig, logger }) => {
        if (command !== 'build') return
        updateConfig({ vite: { plugins: [preload] } })
        if (process.env.VITE_DATA_URL !== undefined) return
        try {
          files = await Promise.all(
            indexFiles.map(async (file) => {
              const response = await fetch(`${dataOrigin}/${prefix}${file}`, {
                signal: AbortSignal.timeout(8000),
              })
              if (!response.ok) throw new Error(`${file}: ${response.status}`)
              return { file, bytes: await response.arrayBuffer() }
            }),
          )
          updateConfig({ vite: { define: { 'import.meta.env.VITE_LOCAL_INDEX': 'true' } } })
        } catch (error) {
          logger.warn(`Using remote Atlas index: ${error}`)
        }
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

        if (!files.length) return
        const folder = new URL(prefix, dir)
        await mkdir(folder, { recursive: true })
        await Promise.all(
          files.map(({ file, bytes }) => writeFile(new URL(file, folder), new Uint8Array(bytes))),
        )
      },
    },
  }
}
