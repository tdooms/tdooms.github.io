import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const [slug, ...sources] = process.argv.slice(2)
if (!slug || !/^[a-z0-9-]+$/.test(slug) || ![0, 2].includes(sources.length)) {
  throw new Error('Usage: bun run cover <slug> [light.png dark.png]')
}

const post = await readFile(`src/content/blogs/${slug}.mdx`, 'utf8')
const frontmatter = post.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n/)
if (!frontmatter) throw new Error(`Missing frontmatter for ${slug}`)
const { imagePrompt, nightDetail } = Bun.YAML.parse(frontmatter[1])
if (!imagePrompt?.trim()) throw new Error(`Missing imagePrompt for ${slug}`)

const common = `A full-bleed 5:3 landscape editorial photograph of a precise miniature installation for a Scandinavian design annual. Layered wood veneer, paper, glass and machined brass. A bold graphic silhouette readable at thumbnail size, tactile imperfections, crisp edges, breathing room. No text, labels, borders or panels.`
const day = `Bright Nordic day. Warm white paper, pale honey birch plywood with fine grain, muted sage and a hint of persimmon. Soft directional morning sun and precise long shadows.`
const night = `Use the daylight cover as the reference. Preserve its framing, scale and subject. Reimagine it as a futuristic solarpunk garden at midnight. Deep emerald shadows, dark timber, living ferns, opalescent solar glass and warm amber lights. Delicate mint fiber optics built into the architecture. Moonlight on floating precision instruments. Keep it tactile and restrained.`

if (sources.length === 0) {
  console.log(
    `LIGHT\n${common}\n${day}\n${imagePrompt}\n\nDARK\n${common}\n${night}\n${nightDetail ?? ''}`,
  )
} else {
  // Decode both sources before replacing either cover.
  const images = await Promise.all(
    sources.map((file) =>
      sharp(file).autoOrient().resize(950, 570).webp({ quality: 84 }).toBuffer(),
    ),
  )
  for (const [index, theme] of ['light', 'dark'].entries()) {
    await writeFile(`src/assets/thumbnails/${slug}-${theme}.webp`, images[index])
  }
}
