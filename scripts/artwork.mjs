import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

export const width = 950
export const height = 570
export const themes = ['light', 'dark']

// SHA-256 prefixes of the approved day + night sheet crops. A new export
// must meet the current size even if it reuses one of these filenames.
const originals = new Map(
  Object.entries({
    questions: '80949e8a3b8771959bcf',
    medicine: '9f4a991e3e5ae87c24d3',
    tokenized: 'bb869097d21eaa602a7f',
    tensors: 'bcc11b9d2d55a3e8b3cd',
    bazinga: '9afe499e1ac14e8b766e',
    covariance: '528b36824d0c2c271ec7',
    primer: '4fe52feb413eccc6c224',
    biosecurity: '25806f5bc4378b100843',
    kimi: 'db84ee7149a622a970e7',
  }),
)

export async function audit(root = 'src') {
  const folder = join(root, 'assets/thumbnails')
  const unused = new Set(readdirSync(folder).filter((f) => f.endsWith('.webp')))
  const errors = []
  const small = []
  for (const kind of ['blogs', 'papers']) {
    const files = readdirSync(join(root, 'content', kind))
    for (const file of files.filter((f) => !f.startsWith('_') && f.endsWith('.mdx'))) {
      const id = file.slice(0, -4)
      const paths = themes.map((theme) => id + '-' + theme + '.webp')
      const missing = paths.filter((path) => !unused.delete(path))
      if (missing.length) {
        errors.push(file + ' needs ' + missing.join(' and '))
        continue
      }
      const buffers = paths.map((path) => readFileSync(join(folder, path)))
      if (buffers[0].equals(buffers[1])) {
        errors.push(file + ' has identical day and night covers')
        continue
      }
      const signature = createHash('sha256')
        .update(buffers[0])
        .update(buffers[1])
        .digest('hex')
        .slice(0, 20)
      if (originals.get(id) === signature) {
        small.push(id)
        continue
      }
      for (const [i, buffer] of buffers.entries()) {
        try {
          const image = sharp(buffer, { failOn: 'error' })
          const meta = await image.metadata()
          if (meta.format !== 'webp' || meta.width !== width || meta.height !== height)
            errors.push(
              `${paths[i]} is ${meta.width}×${meta.height} ${meta.format}. Expected ${width}×${height} WebP`,
            )
          else await image.raw().toBuffer()
        } catch {
          errors.push(paths[i] + ' is unreadable')
        }
      }
    }
  }
  for (const file of unused) errors.push('No publication for ' + file)
  if (errors.length) throw new Error('Cover audit failed\n' + errors.join('\n'))
  return small.sort()
}
