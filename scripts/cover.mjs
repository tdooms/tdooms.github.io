import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const [slug, ...sources] = process.argv.slice(2)
if (!slug || !/^[a-z0-9-]+$/.test(slug) || ![0, 2].includes(sources.length)) {
  throw new Error('Usage: bun run cover <slug> [light.png dark.png]')
}

async function promptFor(slug) {
  const blog = Bun.file(`src/content/blogs/${slug}.mdx`)
  if (!(await blog.exists())) {
    return Bun.TOML.parse(await readFile(`src/content/papers/${slug}/metadata.toml`, 'utf8'))
  }
  const frontmatter = (await blog.text()).match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n/)
  if (!frontmatter) throw new Error(`Missing frontmatter for ${slug}`)
  return Bun.YAML.parse(frontmatter[1])
}
const { imagePrompt, nightDetail } = await promptFor(slug)
if (!imagePrompt?.trim()) throw new Error(`Missing imagePrompt for ${slug}`)

const common = `A full-bleed 5:3 landscape editorial illustration. Blend a Nordic miniature in layered birch, folded paper, brass and glass with a wilderness travel poster. Cut distinct planes of colour, atmospheric silhouettes, sharp long shadows, intricate details and fine wood grain. Leave breathing room. No lettering, borders or panels.`
const day = `Bright morning light on warm ivory paper. Honey birch and persimmon, dark petrol pine and sage silhouettes against pale apricot mist.`
const night = `Recolour the daylight reference as a quiet solarpunk evening. Keep the same framing, shapes and level of detail. Deep emerald shadows, jade mist, mint moonlight, amber lamps and delicate luminous seams in wood and glass.`

if (sources.length === 0) {
  console.log(
    `LIGHT\n${common}\n${day}\n${imagePrompt}\n\nDARK\n${common}\n${night}\n${nightDetail ?? ''}`,
  )
} else {
  // Decode both sources before replacing either cover.
  const images = await Promise.all(
    sources.map((file) =>
      sharp(file)
        .autoOrient()
        .resize(950, 570, { withoutEnlargement: true })
        .webp({ quality: 84 })
        .toBuffer(),
    ),
  )
  for (const [index, theme] of ['light', 'dark'].entries()) {
    await writeFile(`src/assets/thumbnails/${slug}-${theme}.webp`, images[index])
  }
}
