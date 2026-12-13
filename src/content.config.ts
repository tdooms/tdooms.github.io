import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { islands, type Island } from './islands'

const island = z.enum(Object.keys(islands) as Island[])
const text = z.string().trim().min(1)
const url = z.httpUrl()
const link = z.union([url, z.string().regex(/^\/(?!\/)/)])
const publication = z.strictObject({
  title: text,
  subtitle: text,
  date: z.iso.date(),
  island,
  featured: z.boolean().default(false),
  heading: text.optional(),
  full: text.optional(),
  description: text.optional(),
  path: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  external: url.optional(),
  milestone: text.optional(),
  prompt: text,
  night: text,
})
const blogs = defineCollection({
  loader: glob({ pattern: '[^_]*.mdx', base: './src/content/blogs' }),
  schema: publication,
})
const papers = defineCollection({
  loader: glob({ pattern: '[^_]*.mdx', base: './src/content/papers' }),
  schema: publication
    .extend({
      posted: z.iso.date().optional(),
      conference: text,
      labels: z.array(z.string()).optional(),
      description: text,
      authors: z.array(text).min(1),
      code: link.optional(),
      demo: link.optional(),
      video: link.optional(),
      slides: link.optional(),
      paper: link.optional(),
      earlier: url.optional(),
      blog: url.optional(),
      models: link.optional(),
      news: z.object({ outlet: text, url }).optional(),
      preprint: url.optional(),
      workshop: z.string().optional(),
      bibtex: z.string().optional(),
    })
    .refine((data) => !data.posted || data.blog, {
      message: 'A companion post date needs a blog URL',
    }),
})

const education = defineCollection({
  loader: glob({ pattern: '**/[^_]*.toml', base: './src/content/education' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      start: z.string(),
      end: z.string().optional(),
      icon: image(),
      grade: z.string().optional(),
      subject: z.string().optional(),
      advisor: z.string().optional(),
    }),
})

const work = defineCollection({
  loader: glob({ pattern: '**/[^_]*.toml', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      icon: image(),
      title: z.string(),
      start: z.string(),
      end: z.string().optional(),
      text: z.string(),
    }),
})

const languages = defineCollection({
  loader: glob({ pattern: '**/[^_]*.toml', base: './src/content/languages' }),
  schema: z.object({
    name: z.string(),
    level: z.string(),
    percent: z.number(),
    order: z.number(),
  }),
})

const awards = defineCollection({
  loader: glob({ pattern: '**/[^_]*.toml', base: './src/content/awards' }),
  schema: z.object({
    title: z.string(),
    start: z.string(),
    end: z.string().optional(),
    order: z.number(),
  }),
})

const news = defineCollection({
  loader: glob({ pattern: '**/[^_]*.toml', base: './src/content/news' }),
  schema: z.object({
    // `title` supports **bold** markdown — for optional emphasis.
    title: z.string(),
    date: z.iso.date(),
    link: link.optional(),
    island,
  }),
})

export const collections = {
  papers,
  blogs,
  education,
  work,
  languages,
  awards,
  news,
}
