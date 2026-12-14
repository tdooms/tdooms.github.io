import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { blogs, papers, news, checkBody } from '../src/lib/publication.ts'
import { audit } from './artwork.mjs'

const post = {
  title: 'Title',
  subtitle: 'Subtitle',
  island: 'weights',
  date: '2025-01-01',
  featured: false,
  prompt: 'Sun',
  night: 'Moon',
}
const paper = {
  ...post,
  authors: ['Thomas Dooms'],
  conference: 'TMLR',
  description: 'An abstract.',
  paper: '/article.pdf',
  bibtex: '@article{example}\n',
}
const external = 'https://example.org/'

test('published items require an island, deliberate size and both prompts', () => {
  blogs.parse(post)
  for (const key of Object.keys(post)) {
    const missing = { ...post }
    delete missing[key]
    assert.equal(blogs.safeParse(missing).success, false, key)
  }
  for (const data of [
    { island: 'typo' },
    { date: '2025-02-29' },
    { prompt: ' ' },
    { night: '' },
    { feature: true },
  ])
    assert.equal(blogs.safeParse({ ...post, ...data }).success, false)
  assert.equal(
    news.safeParse({ title: post.title, date: post.date, island: post.island }).success,
    false,
  )
})
test('local and external publications are distinct', () => {
  blogs.parse({ ...post, external })
  assert.equal(papers.parse(paper).bibtex, paper.bibtex)
  for (const data of [
    { bibtex: undefined },
    { bibtex: '   ' },
    { paper: undefined },
    { authors: [] },
    { posted: post.date },
    { external },
    { labels: ['typo'] },
  ])
    assert.equal(papers.safeParse({ ...paper, ...data }).success, false)
  assert.equal(blogs.safeParse({ ...post, external, path: 'ignored' }).success, false)
  assert.throws(() => checkBody('example', undefined, '  '), /example/)
  assert.throws(() => checkBody('example', external, 'Hidden writing'), /example/)
})

test('cover audit detects missing, duplicated, undersized and orphaned files', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'cover-check-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const dir = join(root, 'assets/thumbnails')
  for (const path of [dir, join(root, 'content/blogs'), join(root, 'content/papers')])
    mkdirSync(path, { recursive: true })
  writeFileSync(join(root, 'content/blogs/kimi.mdx'), '')
  const copy = (from, to = from) =>
    copyFileSync('src/assets/thumbnails/' + from + '.webp', join(dir, to + '.webp'))
  copy('kimi-light')
  await assert.rejects(audit(root), /kimi-dark/)
  copy('kimi-dark')
  assert.deepEqual(await audit(root), [])
  copy('kimi-light', 'kimi-dark')
  await assert.rejects(audit(root), /identical/)
  copyFileSync('public/icon-192.png', join(dir, 'kimi-dark.webp'))
  await assert.rejects(audit(root), /950×570/)
  copy('bae-dark', 'kimi-dark')
  copy('bae-light', 'kimi-light')
  assert.deepEqual(await audit(root), [])
  for (const legacy of await audit()) {
    copy(legacy + '-light', 'kimi-light')
    copy(legacy + '-dark', 'kimi-dark')
    await assert.rejects(audit(root), /950×570/)
  }
  writeFileSync(join(dir, 'kimi-dark.webp'), 'broken')
  await assert.rejects(audit(root), /unreadable/)
  copy('bae-light')
  await assert.rejects(audit(root), /No publication/)
})

test('motifs are optional but a supplied one must describe the idea', () => {
  papers.parse({ ...paper, motif: 'Three pieces fit the bird that dives at the arch.' })
  assert.throws(() => papers.parse({ ...paper, motif: '   ' }))
})
