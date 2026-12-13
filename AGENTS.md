# tdooms.github.io

Personal research website: Astro 7 generates static HTML, Svelte 5 handles the eigenvector demo and Atlas, and Tailwind 4 supplies styling. Bun manages dependencies; Node.js 22.23.4+ runs Astro and the checks. CI uses Node 26 LTS. GitHub Actions deploys to GitHub Pages after the build and browser checks pass on the same artifact.

Keep project guidance in this file. Do not commit review logs, local agent settings, credentials, or unpublished drafts. An underscore excludes content from the site; it does not make a tracked file private. Use GitHub's noreply email for commits. Check the commit and built output before publishing.

## Architecture

- Use normal links between static pages. Hover prefetch remains enabled; no client-side page router is needed.
- Atlas owns `/bae/`. Its small navigation module stores `?composite=` and `?q=` in browser history. Composite links must work when copied or opened in another tab. Back/Forward must preserve the current search and selected view.
- `Explorer.svelte` owns fetching and error states. It resolves the selected index row once and passes it with the loaded composite data; display components do not repeat that lookup or validate decoded buffers. It cancels requests for an abandoned view. Composite code and vocabulary load on first selection. Only HTTP 404 means an optional cluster annotation is absent.
- The Atlas HTML preloads the three shared index files through the same URL builder as Explorer, and supplies a loading fallback before hydration. Production builds serve a snapshot of the three overview files alongside the site. Rebuild after updating the model data. If the snapshot is unavailable or a custom `VITE_DATA_URL` is set, all files load from the configured origin. KaTeX loads with the first equation; share its in-flight promise across instances so WebKit does not duplicate the download.
- Arrow decoding and coordinate conversion live in `bae/lib/arrow.ts` and `manifold.ts`. Validate the transport boundary; never fill missing scientific data with zeros.
- Validate every context token against the vocabulary before exposing a composite. Renderers consume the verified data; they must not discover missing tokens after the loading error boundary.
- `Manifold.svelte` owns a Three.js scene for its current points, stops requesting frames when idle or hidden, and disposes it on replacement. Custom shaders must convert linear colours to the renderer's output colour space. Charts import only the ECharts features they use.
- `tsconfig.json` owns import aliases. Imported Atlas code is maintained here and follows the same type and formatting checks as the rest of the site.

## Styling and content

`src/assets/app.css` owns the birch and solarpunk palettes through Tailwind theme variables. Use `base-*`, `base-content`, `primary`, and `secondary`; avoid hardcoded surface/text grays that break dark mode. Override the existing tokens instead of adding a parallel palette.

Keep the background still and attached to the document so it scrolls with the writing. Keep Atlas and print backgrounds plain.

Light is the default. The manual toggle persists to localStorage, restores before paint, and resynchronizes on native `pageshow`. Atlas canvas renderers subscribe to the shared theme store because CSS cannot repaint a canvas.

Layout owns the global CSS and KaTeX stylesheet. Avoid importing those styles again in islands. Keep interactive demos lazy with `client:visible`; The Atlas page uses one media query for both the data preloads and the dynamic Svelte mount. Below 768 px wide or 480 px high, show the paper and a copyable deep link without loading the viewer or model data.

Tablets expose every Atlas panel through native buttons. Use native popovers for explanations and keep scrolling regions keyboard reachable. Honor reduced motion in CSS and canvas renderers; automatic rotation can be explicitly enabled by the visitor.

Keep citations available on phones. The small footer illustrations return to `/#blog` or `/#papers`. Keep the homepage sections as the only listings. Keep the page structure small. Atlas return links preserve the search.

Explanation cards open on desktop hover as well as touch and keyboard activation. Position them before their first visible paint, including after viewport changes. Keep them readable while the pointer moves into the card, and preserve Escape and outside-click dismissal.

The overview colours effective rank from 1 to 5+. Preserve the original values for tooltips and filtering. Recheck the rank distribution when changing models. Overview dot tooltips use a consistent width and stay above their point, constrained at plot edges. Avoid automatic side switching and animated movement between unrelated marks.

Personal styling belongs in the existing photos, writing and birch and solarpunk details. Keep figures still and hover movements small. Do not add an animation library for decorative effects.

The Zalgo in `/bazinga` deliberately spills into the navigation. Keep article overflow visible; the apparent corruption is part of the joke.

Keep the introduction conversational and curious; avoid forceful metaphors such as "pry it out."

Keep Google Analytics and its deferred loading; Thomas uses it.

- Blogs: `src/content/blogs/*.mdx`; an initial underscore excludes drafts. The filename is the default URL slug.
- Papers live in `src/content/papers/<id>/metadata.toml`. Local papers also have `content.mdx` starting at h2. The page supplies h1. Set `external` to a full URL for a paper or blog hosted elsewhere. It will appear in the archive without a local page. Use `paper` for the resource linked from a local paper page. An earlier workshop paper can be attached with `workshopPaper`.
- Local blog and paper entries share `src/pages/[slug].astro` and a single URL namespace. The default URL is `/<id>/`. Use the optional `path` field for a more descriptive slug or to avoid a collision. Keep the ID and art unchanged. The Atlas owns `/bae/`, the paper is `/bilinear-autoencoders/`. The paper and poster printed `/demos/manifolds` and `/research/bae`. Keep the two redirects in `astro.config.mjs` working.
- Assign each work to an island in `src/lib/journal.ts`. Use `compact(...)` for a text-only timeline item. Both archives use illustrated cards. When a paper and a related external post share an ID, a single local research page can collect both resources. Check the two archive links after adding shared IDs.
- Titles and headings use sentence case. Paper `shortTitle` uses title case for cards and page headings. Descriptions are one sentence ending in a period, 80–91 characters.
- Preserve published BibTeX and author forms. Use one display name per author; BibTeX may differ.
- News lives in TOML. `**bold**` emphasizes the named thing announced, not the verb. Titles have no trailing period.
- External links open in a new tab with `rel="noopener noreferrer"`. Astro components use an explicit external flag; MDX gets these attributes from the configured rehype plugin.

## Illustration guide

**Nordic cut-paper landscapes and miniature scientific models, with soft solarpunk night lighting.** Think of a handmade object in a Scandinavian room overlooking the same water as the map. The scene should suggest what the work is about even at 160 pixels wide. Use the following references from this repository before drafting a prompt. Compare both `-light.webp` and `-dark.webp` under `src/assets/thumbnails/`.

- `evee` shows how a single vermilion rung in a wooden helix can explain variation. This is the reference for a close-up.
- `similarity` uses two differently folded swans with the same silhouette. This is the reference for a visual analogy.
- `shaping` sets a glass prism beside the water. Use it for the balance of tabletop, landscape and light.
- `medicine` turns a heart into a grove. `compositional` uses fitted pieces of a kingfisher. Both leave space around the subject.

### Map and headings

For island art, read [the seven island prompts](src/assets/map/prompts.md). Use the transparent AVIF sheets as visual references. The moving parts live in `src/components/Coast.astro` and `src/lib/journey.ts`. The crop boundaries, label positions and sailing paths live in `src/lib/coast.ts`. Keep the original silhouettes aligned in both themes. Test with reduced motion, then follow the boat in both directions. Check the lift cable endpoints, the wheel axle, the arch opening and the beam pivot before replacing artwork.

The archive illustrations are native SVG. Draw on the existing 220 × 62 viewBox. The shore meets the rule at y=48. Use `currentColor` for silhouettes, the shared mist gradient for distance and `--light` for windows and reflections. Check at 120px wide. Keep SVG IDs unique across the hidden archives too.

### Compose the pair

1. Write the idea in one sentence. Pick a concrete object and one visible change, relationship or physical action that expresses it. Give each work a distinct motif. A reader should recognise the subject from its silhouette. Skip generic neural-network diagrams, floating symbols, text, frames and watermarks.
2. Compose a full-bleed **5:3 landscape**. Keep the important parts near the centre with clear margins for cropping. Build depth from a few overlapping planes, sharp cast shadows, delicate cut edges and fine wood grain. Reserve detail for the focal point. Distant scenery fades into mist. Use a plain tabletop when a landscape would distract. Snowy peaks belong to particular places like Bilinear Peaks.
3. For day, use warm ivory, pale apricot haze, honey birch, dark petrol pine and sage. One persimmon accent can pick out the key detail. Materials include folded paper, translucent glass and brushed brass. Aim for the graphic clarity of a vintage wilderness poster. Avoid pixel art, heavy outlines, photorealistic product shots and borrowed game landmarks.
4. For night, edit the approved day image. Preserve the crop, viewpoint, object count, geometry and scale. Light the same materials with deep emerald shadows, jade mist, a mint rim and sparse amber windows or glowing seams. Keep the subject readable. Use a moon only when the sky is visible. Leave out neon circuitry and elaborate technology.
5. Keep the rest of the site quiet. The map's personal landmarks include Antwerp Cathedral, the tiny gondola and the lighthouse that follows the boat. The three archive headings are hand-drawn SVG in `src/components/Shore.astro`. Blog has a writing cabin, Papers an observatory and News a coastal radio station. Reuse their shared colours, waterline and sun or crescent. Keep these small enough to sit on the heading rule. The résumé stays plain.

### Generate and inspect a cover

The source of the shared day and night wording is `scripts/cover.mjs`. Each entry supplies an `imagePrompt` for the scene and an optional `nightDetail` for the lighting change. Store them in blog MDX frontmatter or paper metadata. If the same ID has both, the blog prompt currently wins. Use the same illustration wherever that work appears.

1. Run `bun run cover <id>` with no image arguments. For example, `bun run cover shaping` prints both prompts without writing files.
2. Generate one opaque image with ImageGen using the entire LIGHT prompt. Inspect the result before continuing. Check the silhouette, meaning and any mechanical or optical details. If an important adjustment is needed, save it in the source prompt too.
3. Pass the selected day image as the editing reference to ImageGen with the entire DARK prompt. Check that switching between the two leaves the composition steady. Regeneration is approximate. Keep the reviewed WebPs for exact reproduction.
4. Run `bun run cover <id> /path/to/light.png /path/to/dark.png`. The **day file comes first**. This replaces both outputs at `src/assets/thumbnails/<id>-{light,dark}.webp`, cropped to 950 × 570 at quality 84 for full-size inputs. Commit both WebPs and the prompt together. The site serves static assets and never calls an image model at runtime.
5. Inspect the pair on the archive, on the timeline if featured, and on the local page if one exists. Check a phone and a wide desktop, including a reload in dark mode. Ensure that the small crop reads clearly and that no text, captions or unrelated scenery slipped in.

## Verification

```bash
bun install --frozen-lockfile
bunx playwright install chromium
bun run dev
bun run check:ci
```

`check:ci` checks formatting, checks Astro and Svelte/TypeScript, runs the static-link checker fixtures, builds once, validates built links/fragments, and runs Playwright against that output. Standalone `bun run test` builds before testing.

Use `bunx prettier --write <files>` for scoped formatting. Do not weaken a check to make a change pass. Static checks cover all maintained source, including Atlas.

Scope browser selectors to the intended component: a paper card and a news item on the home page can share the same link destination. When checking tooltip geometry, wait for the newly hovered datum's content first; the previous card can remain briefly visible.

For camera-motion checks, compare rendered canvas pixels; element screenshots also capture overlaid controls and their focus animations. Keep keyboard focus within Atlas content after view navigation, and preserve an input that the visitor is typing in while data loads. Camera letter keys belong only to the focused plot.

Playwright runs Chromium locally. CI also runs Firefox and WebKit; headed Firefox uses Xvfb for software WebGL. Atlas fixtures protect behavior without a remote dataset, and separate live-data/external-link smoke tests verify published resources. Those network checks can fail when an external service is unavailable.

`bun run perf` builds and runs Lighthouse over every generated page, three desktop runs each. The budgets are owned by `lighthouse.config.json`; reports go to `.lighthouseci/`. The best value per metric preserves the previous Lighthouse CI aggregation; missing measurements fail. Run timing benchmarks on an idle host. `node scripts/perf.mjs / /bae/` checks a smaller batch against the existing build. `bun run audit` combines the functional checks and Lighthouse. A successful build does not establish that performance budgets passed.

After changing dependencies or Vite configuration, restart an active dev server if it reports stale optimized dependencies. Production builds are checked separately.
