import { z } from 'astro/zod'
import { islands, type Island } from '../islands.ts'

const island = z.enum(Object.keys(islands) as Island[])
const text = z.string().trim().min(1)
const url = z.httpUrl()
const link = z.union([url, z.string().regex(/^\/(?!\/)/)])
const entry = z.strictObject({ title: text, date: z.iso.date(), island })

export const news = entry.extend({ link, timeline: z.boolean().default(true) })
const publication = entry.extend({
  subtitle: text,
  featured: z.boolean(),
  full: text.optional(),
  milestone: text.optional(),
  motif: text.optional(),
  prompt: text,
  night: text,
})

// Local articles have a reader. Remote articles have one destination.
const local = {
  external: z.never().optional(),
  heading: text.optional(),
  path: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
}
const remote = { external: url, heading: z.never().optional(), path: z.never().optional() }
const blog = publication.extend({ description: text.optional() })
export const blogs = z.union([blog.extend(local), blog.extend(remote)])

const paper = publication.extend({
  conference: text,
  authors: z.array(text).min(1),
  description: text,
  labels: z.array(z.enum(['workshop', 'spotlight', 'dataset'])).optional(),
})
const reader = paper
  .extend({
    ...local,
    paper: link,
    bibtex: z.string().regex(/\S/, 'Expected a nonempty citation'),
    code: link.optional(),
    demo: link.optional(),
    models: link.optional(),
    video: link.optional(),
    slides: link.optional(),
    earlier: url.optional(),
    blog: url.optional(),
    posted: z.iso.date().optional(),
    preprint: url.optional(),
    workshop: text.optional(),
    news: z.strictObject({ outlet: text, url }).optional(),
  })
  .refine((data) => !data.posted || data.blog, {
    path: ['blog'],
    message: 'A companion post date needs a blog URL',
  })
export const papers = z.union([reader, paper.extend(remote)])

export function checkBody(id: string, external: string | undefined, body: string | undefined) {
  if (external && body?.trim())
    throw new Error(id + ': external publications cannot display an MDX body')
  if (!external && !body?.trim())
    throw new Error(id + ': write the local article or supply an external URL')
}
