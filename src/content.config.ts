import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import * as publication from './lib/publication'

const blogs = defineCollection({
  loader: glob({ pattern: '[^_]*.mdx', base: './src/content/blogs' }),
  schema: publication.blogs,
})
const papers = defineCollection({
  loader: glob({ pattern: '[^_]*.mdx', base: './src/content/papers' }),
  schema: publication.papers,
})
const news = defineCollection({
  loader: glob({ pattern: '**/[^_]*.toml', base: './src/content/news' }),
  schema: publication.news,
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

export const collections = {
  papers,
  blogs,
  education,
  work,
  languages,
  awards,
  news,
}
