// @ts-check
import { defineConfig, fontProviders } from 'astro/config'

import svelte from '@astrojs/svelte'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import icon from 'astro-icon'
import tailwindcss from '@tailwindcss/vite'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeExternalLinks from 'rehype-external-links'
import { unified } from '@astrojs/markdown-remark'

// https://astro.build/config
export default defineConfig({
  site: 'https://tdooms.github.io',
  compressHTML: true,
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
      provider: fontProviders.google(),
      weights: [500],
      styles: ['normal'],
    },
    {
      name: 'Fira Sans',
      cssVariable: '--font-fira-sans',
      provider: fontProviders.google(),
      // Exactly the weights the site uses (font-medium/semibold/bold + body).
      // All four are preloaded in Layout.astro: a weight that is used but only
      // discovered via the render-blocking CSS arrives late and repaints the
      // text LCP past the 1 s budget (this bit us with 500/600).
      weights: [400, 500, 600, 700],
      styles: ['normal'],
    },
    {
      name: 'Fira Code',
      cssVariable: '--font-fira-code',
      provider: fontProviders.google(),
      weights: [400, 500],
      styles: ['normal'],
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
  integrations: [svelte(), mdx(), sitemap(), icon({ iconDir: 'src/assets/icons' })],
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
      'import.meta.env.VITE_DATA_URL': JSON.stringify(
        process.env.VITE_DATA_URL ?? 'https://pub-d5f674c4bd644b7d93b17b2b68f31a22.r2.dev',
      ),
    },
  },
})
