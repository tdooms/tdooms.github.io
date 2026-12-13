import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const paperIdFromEntry = ({ entry }: { entry: string }) => entry.split('/')[0] ?? entry

// The internal ID still names the artwork and pairs related posts and papers.
const publication = {
  title: z.string(),
  date: z.string(),
  path: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  external: z.url().optional(),
}

const papers = defineCollection({
  loader: glob({
    pattern: '*/metadata.toml',
    base: './src/content/papers',
    generateId: paperIdFromEntry,
  }),
  schema: z.object({
    ...publication,
    shortTitle: z.string().optional(),
    conference: z.string(),
    labels: z.array(z.string()).optional(),
    description: z.string(),
    authors: z.array(z.string()),
    code: z.string().optional(),
    demo: z.string().optional(),
    video: z.string().optional(),
    slides: z.string().optional(),
    paper: z.string().optional(),
    workshopPaper: z.url().optional(),
    blog: z.url().optional(),
    models: z.string().optional(),
    news: z.object({ outlet: z.string(), url: z.url() }).optional(),
    preprint: z.url().optional(),
    workshop: z.string().optional(),
    bibtex: z.string().optional(),
  }),
})

const papersContent = defineCollection({
  loader: glob({
    pattern: '*/content.mdx',
    base: './src/content/papers',
    generateId: paperIdFromEntry,
  }),
  schema: z.object({}).strict(),
})

const blogs = defineCollection({
  loader: glob({ pattern: '**/[^_]*.mdx', base: './src/content/blogs' }),
  schema: z.object({
    ...publication,
    description: z.string().optional(),
    imagePrompt: z.string().trim().min(1),
    nightDetail: z.string().optional(),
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
    date: z.string(),
    link: z.string().optional(),
    external: z.boolean().optional(),
  }),
})

export const collections = {
  papers,
  papersContent,
  blogs,
  education,
  work,
  languages,
  awards,
  news,
}
