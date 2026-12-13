import { parseFrontmatter } from '@astrojs/markdown-remark'
import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { audit, width, height, themes } from './artwork.mjs'

const [slug, ...sources] = process.argv.slice(2)
if (slug === '--check') {
  const legacy = await audit()
  if (legacy.length) console.warn('Original 530×318 covers still in use — ' + legacy.join(', '))
  console.log('Cover pairs verified')
  process.exit(0)
}
if (!slug || !/^[a-z0-9-]+$/.test(slug) || ![0, 2].includes(sources.length)) {
  throw new Error('Usage: bun run cover <slug> [light.png dark.png]')
}

const files = ['blogs', 'papers']
  .map((folder) => `src/content/${folder}/${slug}.mdx`)
  .filter(existsSync)
if (files.length !== 1) throw new Error('Expected exactly one publication named ' + slug)
const { prompt, night } = parseFrontmatter(await readFile(files[0], 'utf8')).frontmatter
if (!prompt?.trim() || !night?.trim()) throw new Error('Missing prompt or night for ' + slug)

const common = `A full-bleed 5:3 landscape editorial illustration. Blend a Nordic miniature in layered birch, folded paper, brass and glass with a wilderness travel poster. Cut distinct planes of colour, atmospheric silhouettes, sharp long shadows, intricate details and fine wood grain. Leave breathing room. No lettering, borders or panels.`
const day = `Bright morning light on warm ivory paper. Honey birch and persimmon, dark petrol pine and sage silhouettes against pale apricot mist.`
const evening = `Recolour the daylight reference as a quiet solarpunk evening. Keep the same framing, shapes and level of detail. Deep emerald shadows, jade mist, mint moonlight, amber lamps and delicate luminous seams in wood and glass.`

if (sources.length === 0) {
  console.log(`LIGHT\n${common}\n${day}\n${prompt}\n\nDARK\n${common}\n${evening}\n${night}`)
} else {
  // Decode both sources before replacing either cover.
  const images = await Promise.all(
    sources.map((file) =>
      sharp(file)
        .autoOrient()
        .resize(width, height, { withoutEnlargement: true })
        .webp({ quality: 84 })
        .toBuffer({ resolveWithObject: true }),
    ),
  )
  if (images.some(({ info }) => info.width !== width || info.height !== height)) {
    throw new Error(
      `Both source images must be at least ${width} × ${height}. Neither file was replaced.`,
    )
  }
  if (images[0].data.equals(images[1].data))
    throw new Error('Use distinct day and night images. Neither file was replaced.')
  for (const [index, theme] of themes.entries()) {
    await writeFile(`src/assets/thumbnails/${slug}-${theme}.webp`, images[index].data)
  }
}
