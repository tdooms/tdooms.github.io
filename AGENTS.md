# tdooms.github.io

Astro 7 generates the static site. Svelte 5 handles the eigenvector demo and Atlas. Tailwind 4 supplies styling. Use the Node version in `.node-version` and the Bun version in `package.json`. CI uses the same pins and `bun.lock`. GitHub Actions publishes the checked build to GitHub Pages on main.

Keep project guidance in this file. Do not commit review logs, local agent settings, credentials, or unpublished drafts. An underscore excludes content from the site; it does not make a tracked file private. Use GitHub's noreply email for commits. Check the commit and built output before publishing.

## Where to edit

| Change                                                      | Source                                                                                    |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Publish a blog or paper                                     | One MDX file in `src/content/blogs/` or `src/content/papers/` and its reviewed cover pair |
| Edit the introduction                                       | `src/components/Profile.astro`                                                            |
| Rename an island, change its paragraph or reorder the story | `src/islands.ts`                                                                          |
| Edit a news announcement                                    | `src/content/news/<id>.toml`                                                              |
| Change the two list sizes, spacing or card typography       | `src/assets/records.css`                                                                  |
| Change the shared palette, typefaces or reading width       | `src/assets/app.css`                                                                      |
| Edit the map layout, water and painted accents              | `src/assets/journey.css`                                                                  |
| Change map placement or sailing paths                       | `src/lib/coast.ts`                                                                        |
| Change the reader for both blogs and papers                 | `src/pages/[slug].astro` and `EntryHeader.astro`, `EntryNav.astro`                        |
| Change the Atlas overview or selected view                  | `src/components/bae/Overview.svelte` or `Composite.svelte`                                |

## Architecture

- Use normal links between static pages. Hover prefetch remains enabled; no client-side page router is needed.
- Atlas owns `/bae/`. Its small navigation module stores `?composite=` and `?q=` in browser history. Composite links must work when copied or opened in another tab. Back/Forward must preserve the current search and selected view.
- `Explorer.svelte` switches between overview and detail, manages focus and cancels stale requests. `bae/lib/load.ts` fetches and validates the data. Composite code and vocabulary load on first selection. Only HTTP 404 means an optional cluster annotation is absent.
- A clean build uses the exact fonts in `src/assets/fonts/` and the Atlas overview in `public/<base>/<name>/`. When updating the model, use `src/components/bae/lib/manifest.json` for the two path segments. Replace the three files named in `index-files.json` together and check their distribution. A missing file fails the build. Individual composites and vocabulary still load on demand from R2. For data experiments, `VITE_DATA_URL` overrides the origin for all requests.
- `bae/lib/data.ts` supplies the same URLs to HTML preloads and the viewer. `lib/chart.svelte.ts` owns ECharts setup and disposal. KaTeX loads with the first equation. Keep the shared in-flight promise so WebKit only downloads it once.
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

## Publications

Use the filename as a unique lowercase ID across both folders. Prefix a draft with `_`. An ordinary new entry needs no edits to TypeScript, navigation or tests. For a local blog, start with this MDX and supply both images as described below.

```mdx
---
title: A paper city
subtitle: How a set of simple rules can give each street a character.
date: '2026-01-18'
island: learning
featured: true
prompt: A folded birch city with one persimmon tram winding between the houses.
night: Keep the same streets and light the tram windows with warm amber.
---

The article starts here.
```

- `title` labels the card and the reader. Keep it short. `subtitle` is one sentence of about 10–15 words. Optional `heading` changes the reader and adjacent links. Use `full` only when the formal publication title differs and belongs in the link tooltip.
- `island` is a key from `src/islands.ts`. Choose `featured: true` for an illustrated timeline entry or `featured: false` for compact text. The choice is required. Both archives always display the cover and subtitle.
- Use a quoted ISO date. Each island reads oldest first. The archives read newest first. Only set `milestone` when a particular news event should supply the timeline date while the archive retains the publication date.
- For a local paper, include `conference`, `authors`, `description`, `paper` and `bibtex`. See `src/content/papers/bae.mdx`. Use `paper` for the primary resource and `earlier` for a workshop version. Preserve published BibTeX and author forms. Local blogs and papers need a nonempty body. Begin sections at h2.
- Use `external` to link directly to a remote publication. Omit local fields, reader resources and body text. A paper's `blog` adds a companion link. Adding its date as `posted` also lists that paper in Blog. See `tokenized.mdx` for the single entry that appears in both archives.
- The route defaults to `/<id>/`. Optional `path` overrides the slug independently of the artwork. The Atlas owns `/bae/` and its paper uses `/bilinear-autoencoders/`. Preserve the printed links `/demos/manifolds` and `/research/bae` in `astro.config.mjs`.
- News uses `title`, `date`, `island` and `link`. Use `**bold**` sparingly and omit trailing periods. Reference the news ID in the island paragraph or link to a publication on that island. Set `timeline = false` for a News-only item. Its island still controls the map preview. The news file owns the destination.
- The publication contracts live in `src/lib/publication.ts`. The collections are registered in `src/content.config.ts`. `src/lib/journal.ts` derives the timeline, archive cards and local reading order. External links open in a new tab with `rel="noopener noreferrer"`.

## Illustration guide

**Nordic cut-paper landscapes and miniature scientific models, with soft solarpunk night lighting.** Think of a handmade object in a Scandinavian room overlooking the same water as the map. The scene should suggest what the work is about even at 160 pixels wide. Use the following references from this repository before drafting a prompt. Compare both `-light.webp` and `-dark.webp` under `src/assets/thumbnails/`.

- `evee` shows how a single vermilion rung in a wooden helix can explain variation. This is the reference for a close-up.
- `similarity` uses two differently folded swans with the same silhouette. This is the reference for a visual analogy.
- `shaping` sets a glass prism beside the water. Use it for the balance of tabletop, landscape and light.
- `medicine` turns a heart into a grove. `compositional` shows a kingfisher with three loose feathers. Both leave space around the subject.

### Map and headings

Before changing a cover, island or animation, read [what the details mean](src/assets/map/prompts.md#what-the-details-mean). Keep this short record of personal and scientific connections up to date alongside the art. The same file contains the seven island prompts. Use the transparent AVIF sheets as visual references. Each effect follows its named island. After changing the route, reconnect the hand-drawn paths between neighbouring stops. The moving parts live in `src/components/Coast.astro` and `src/lib/journey.ts`. The crop boundaries, label positions and sailing paths live in `src/lib/coast.ts`. Keep the original silhouettes aligned in both themes. Test with reduced motion, then follow the boat in both directions. Check the lift cable endpoints, the wheel axle, the arch opening and the beam pivot before replacing artwork.

The archive illustrations are native SVG. Draw on the existing 220 × 62 viewBox. The shore meets the rule at y=48. Use `currentColor` for silhouettes, the shared mist gradient for distance and `--light` for windows and reflections. Check at 120px wide. Keep SVG IDs unique across the hidden archives too.

### Compose the pair

1. Write the idea in one sentence. Pick a concrete object and one visible change, relationship or physical action that expresses it. Give each work a distinct motif. A reader should recognise the subject from its silhouette. Skip generic neural-network diagrams, floating symbols, text, frames and watermarks.
2. Compose a full-bleed **5:3 landscape**. Keep the important parts near the centre with clear margins for cropping. Build depth from a few overlapping planes, sharp cast shadows, delicate cut edges and fine wood grain. Reserve detail for the focal point. Distant scenery fades into mist. Use a plain tabletop when a landscape would distract. Snowy peaks belong to particular places like Bilinear Peaks.
3. For day, use warm ivory, pale apricot haze, honey birch, dark petrol pine and sage. One persimmon accent can pick out the key detail. Materials include folded paper, translucent glass and brushed brass. Aim for the graphic clarity of a vintage wilderness poster. Avoid pixel art, heavy outlines, photorealistic product shots and borrowed game landmarks.
4. For night, edit the approved day image. Preserve the crop, viewpoint, object count, geometry and scale. Light the same materials with deep emerald shadows, jade mist, a mint rim and sparse amber windows or glowing seams. Keep the subject readable. Use a moon only when the sky is visible. Leave out neon circuitry and elaborate technology.
5. Keep the rest of the site quiet. The map's personal landmarks include Antwerp Cathedral, the tiny gondola and the lighthouse that follows the boat. The three archive headings are hand-drawn SVG in `src/components/Shore.astro`. Blog has a writing cabin, Papers an observatory and News a coastal radio station. Reuse their shared colours, waterline and sun or crescent. Keep these small enough to sit on the heading rule. The résumé stays plain.

### When a cover belongs on an island

Use optional `motif` in the publication frontmatter to record the question behind the illustration and what the reader should recognise later. This stays out of public copy. Leave it out if the cover stands alone. See [the kingfisher study](src/assets/map/prompts.md#the-kingfisher-study).

### Generate and inspect a cover

The shared wording lives in `scripts/cover.mjs`. Each publication supplies `prompt` for the day scene and `night` for the lighting changes in its own frontmatter. The approved WebPs preserve the exact illustration. The remaining original sheet crops are 530 × 318. Keep them at their native resolution until deliberately replacing a pair. New pairs require at least 950 × 570 source pixels per image.

Run `bun run cover --check` for an inventory. The production build runs the same audit. Only the original paired files qualify for the size exception, identified by their combined fingerprint in `scripts/artwork.mjs`. A replacement must pass the current contract even when it keeps an old filename. Never add new exceptions. Missing, orphaned, unreadable, identical or incorrectly sized files fail the build. Review image meaning, day and night alignment, and landmark placement by eye.

1. Run `bun run cover <id>` with no image arguments. For example, `bun run cover shaping` prints both prompts without writing files.
2. Generate one opaque image with ImageGen using the entire LIGHT prompt. Inspect the result before continuing. Check the silhouette, meaning and any mechanical or optical details. If an important adjustment is needed, save it in the source prompt too.
3. Pass the selected day image as the editing reference to ImageGen with the entire DARK prompt. Check that switching between the two leaves the composition steady. Regeneration is approximate. Keep the reviewed WebPs for exact reproduction.
4. Run `bun run cover <id> /path/to/light.png /path/to/dark.png`. The **day file comes first**. This replaces both outputs at `src/assets/thumbnails/<id>-{light,dark}.webp`, cropped to 950 × 570 at quality 84. Commit both WebPs and the prompt together. The site serves static assets and never calls an image model at runtime.
5. Inspect the pair on the archive, on the timeline if featured, and on the local page if one exists. Check a phone and a wide desktop, including a reload in dark mode. Ensure that the small crop reads clearly and that no text, captions or unrelated scenery slipped in.

## Verification

```bash
bun install --frozen-lockfile
bunx playwright install chromium
bun run dev
bun run check:ci
```

`check:ci` checks formatting, checks Astro and Svelte/TypeScript, runs the static-link checker fixtures, builds once, validates built links/fragments, and runs Playwright against that output. Standalone `bun run test` builds before testing. Keep `--force` on the production build. Changes in an imported publication schema can otherwise leave cached frontmatter intact. Run `bun run astro sync --force` after editing a schema during development.

### Visual checks

Run `bun run visual` to build and compare the site with the committed Chromium views in `tests/views/`. Use `PLAYWRIGHT_SKIP_BUILD=1 bun run visual` after a fresh build. These are opt-in macOS references. Other operating systems can rasterize type differently. The two viewports render at 1440 × 810 and 390 × 844 with motion reduced. Half-resolution captures limit repository size. The Atlas overview uses the checked-in index and the composite detail uses fixed test data.

Inspect expected, actual and diff images in `test-results/` before accepting changes. For an intentional change, refresh the affected views only, for example `bun run visual:update --grep 'desktop light.*weights'`. Review the PNG changes alongside the source. A routine article may change its archive and island views.

Use `bunx prettier --write <files>` for scoped formatting. Do not weaken a check to make a change pass. Static checks cover all maintained source, including Atlas.

Scope browser selectors to the intended component: a paper card and a news item on the home page can share the same link destination. When checking tooltip geometry, wait for the newly hovered datum's content first; the previous card can remain briefly visible.

For camera-motion checks, compare rendered canvas pixels; element screenshots also capture overlaid controls and their focus animations. Keep keyboard focus within Atlas content after view navigation, and preserve an input that the visitor is typing in while data loads. Camera letter keys belong only to the focused plot.

Playwright runs Chromium locally. CI also runs Firefox and WebKit; headed Firefox uses Xvfb for software WebGL. Atlas fixtures protect behavior without a remote dataset, and separate live-data/external-link smoke tests verify published resources. Those network checks can fail when an external service is unavailable.

`bun run perf` builds and runs Lighthouse over every generated page, three desktop runs each. The budgets are owned by `lighthouse.config.json`; reports go to `.lighthouseci/`. The best value per metric preserves the previous Lighthouse CI aggregation; missing measurements fail. Run timing benchmarks on an idle host. `node scripts/perf.mjs / /bae/` checks a smaller batch against the existing build. `bun run audit` combines the functional checks and Lighthouse. A successful build does not establish that performance budgets passed.

After changing dependencies or Vite configuration, restart an active dev server if it reports stale optimized dependencies. Production builds are checked separately.
