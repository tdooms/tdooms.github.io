// @ts-check
import { defineConfig, fontProviders } from 'astro/config'

import svelte from '@astrojs/svelte'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeExternalLinks from 'rehype-external-links'
import { unified } from '@astrojs/markdown-remark'

import { audit } from './scripts/artwork.mjs'
import { atlas, dataOrigin } from './scripts/atlas.mjs'

export default defineConfig({
  site: 'https://tdooms.github.io',
  // URLs printed in the bilinear autoencoder paper and poster.
  redirects: {
    '/demos/manifolds': '/bae/',
    '/research/bae': '/bilinear-autoencoders/',
  },
  // Dev-only chrome, disabled: its lazy-loaded chunks 504 ("Outdated Optimize
  // Dep") after every Vite re-optimization, polluting the console on each
  // config/lockfile change. Its audit features duplicate the real gates
  // (Lighthouse budgets + Playwright). Zero effect on production builds.
  devToolbar: { enabled: false },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
  fonts: [
    {
      name: 'Spectral',
      cssVariable: '--font-spectral',
      provider: fontProviders.local(),
      options: {
        variants: [{ src: ['./src/assets/fonts/spectral.woff2'], weight: 500, style: 'normal' }],
      },
    },
    {
      name: 'Fira Sans',
      cssVariable: '--font-fira-sans',
      provider: fontProviders.local(),
      options: {
        variants: [
          { src: ['./src/assets/fonts/firasans-400.woff2'], weight: 400, style: 'normal' },
          { src: ['./src/assets/fonts/firasans-500.woff2'], weight: 500, style: 'normal' },
          { src: ['./src/assets/fonts/firasans-600.woff2'], weight: 600, style: 'normal' },
          { src: ['./src/assets/fonts/firasans-700.woff2'], weight: 700, style: 'normal' },
        ],
      },
    },
    {
      name: 'Fira Code',
      cssVariable: '--font-fira-code',
      provider: fontProviders.local(),
      options: {
        variants: [
          { src: ['./src/assets/fonts/firacode.woff2'], weight: 400, style: 'normal' },
          { src: ['./src/assets/fonts/firacode.woff2'], weight: 500, style: 'normal' },
        ],
      },
    },
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeKatex,
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
      ],
    }),
  },
  integrations: [
    svelte(),
    mdx(),
    sitemap(),
    atlas(),
    {
      name: 'publication-art',
      hooks: {
        'astro:build:start': async ({ logger }) => {
          const small = await audit()
          if (small.length) logger.warn('Original 530×318 cover pairs — ' + small.join(', '))
        },
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Ship sourcemaps so Lighthouse's valid-source-maps audit passes.
      sourcemap: true,
    },
    optimizeDeps: {
      // Pre-bundle heavy deps at dev-server start so adding new imports of
      // them later doesn't trigger a mid-session re-optimization (which races
      // with in-flight browser requests and returns 504 Outdated Optimize Dep).
      include: ['apache-arrow', 'echarts', 'three', 'three/examples/jsm/controls/OrbitControls.js'],
    },
    define: {
      // Bae's `lib/data.ts` reads this to build the manifold-data root URL.
      // Bake in the R2 public bucket so we don't need a .env file for prod
      // or dev. Override on the command line (`VITE_DATA_URL=... bun run dev`)
      // to point at a local data server during data-format work.
      'import.meta.env.VITE_DATA_URL': JSON.stringify(dataOrigin),
    },
  },
})
