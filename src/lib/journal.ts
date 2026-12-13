import { getCollection, type CollectionEntry } from 'astro:content'
import { islands, type Island } from '../islands'
import { checkBody } from './publication'
import { venue } from './format'

type Entry = CollectionEntry<'blogs'> | CollectionEntry<'papers'>

export interface Work {
  id: string
  date: string
  title: string
  full: string
  href: string
  detail: string
  island: Island
  subtitle?: string
  coverage?: string | undefined
  featured?: boolean
}

function slug({ id, data }: Entry) {
  return data.path ?? id
}

function newest(a: { date: string }, b: { date: string }) {
  return b.date.localeCompare(a.date)
}

async function publications() {
  const [blogs, papers] = await Promise.all([getCollection('blogs'), getCollection('papers')])
  const ids = new Set<string>()
  const paths = new Set(['bae', 'map', 'resume', 'index'])
  for (const entry of [...blogs, ...papers]) {
    if (ids.has(entry.id)) throw new Error('Duplicate artwork ID: ' + entry.id)
    ids.add(entry.id)
    checkBody(entry.filePath ?? entry.id, entry.data.external, entry.body)
    if (entry.data.external) continue
    const path = slug(entry)
    if (paths.has(path)) throw new Error('Duplicate or reserved path /' + path)
    paths.add(path)
  }
  return { blogs, papers }
}

export async function readingPages() {
  const { blogs, papers } = await publications()
  function pages(collection: Entry[]) {
    const entries = collection
      .filter((entry) => entry.data.external === undefined)
      .sort((a, b) => newest(a.data, b.data))
    const links = entries.map((entry) => ({
      href: '/' + slug(entry),
      title: entry.data.heading ?? entry.data.title,
    }))
    return entries.map((entry, i) => ({
      params: { slug: slug(entry) },
      props: { entry, prev: links[i - 1] ?? null, next: links[i + 1] ?? null },
    }))
  }
  return [...pages(blogs), ...pages(papers)]
}

function row(entry: Entry): Work {
  const { title, subtitle, date, featured, external, full, heading } = entry.data
  const paper = entry.collection === 'papers' ? entry.data : undefined
  return {
    id: entry.id,
    island: entry.data.island,
    title,
    subtitle,
    date,
    featured,
    full: full ?? heading ?? title,
    href: external ?? '/' + slug(entry),
    detail: paper ? venue(paper) : 'Blog',
    coverage: paper && paper.external === undefined ? paper.news?.outlet : undefined,
  }
}

export async function loadJournal() {
  const [{ blogs, papers }, news] = await Promise.all([publications(), getCollection('news')])
  news.sort((a, b) => newest(a.data, b.data))
  function event(id: string, stop: Island) {
    const item = news.find((entry) => entry.id === id)
    if (!item || item.data.island !== stop) throw new Error('Missing news on ' + stop + ': ' + id)
    return item.data
  }
  const timeline: Work[] = []
  const posts: Work[] = []
  const research: Work[] = []
  for (const entry of [...blogs, ...papers]) {
    const item = row(entry)
    const { island, milestone } = entry.data
    timeline.push(milestone ? { ...item, date: event(milestone, island).date } : item)
    if (entry.collection === 'blogs') posts.push(item)
    else {
      research.push(item)
      // A companion post shares the paper's page and its single place in the story.
      if (entry.data.external === undefined && entry.data.posted)
        posts.push({ ...item, date: entry.data.posted, detail: 'Blog' })
    }
  }

  const topics = (Object.keys(islands) as Island[]).map((id) => {
    const section = islands[id]
    const text = section.text.map((part) => {
      if (typeof part === 'string' || 'photos' in part) return part
      const { link } = 'link' in part ? part : event(part.id, id)
      return { label: part.label, link, external: !link.startsWith('/') }
    })
    const work = timeline.filter((item) => item.island === id)
    if ('projects' in section) {
      for (const project of section.projects) {
        work.push({
          ...project,
          island: id,
          full: project.title,
          href: 'https://github.com/tdooms/' + project.id,
          detail: 'Code',
        })
      }
    }
    work.sort((a, b) => newest(b, a))
    return { id, label: section.label, island: section.name, text, work }
  })
  const archives = [
    { id: 'blog', title: 'Blog', entries: posts.sort(newest) },
    { id: 'papers', title: 'Papers', entries: research.sort(newest) },
  ] as const
  return { topics, archives, news }
}
