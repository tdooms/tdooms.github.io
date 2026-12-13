import { getCollection, type CollectionEntry } from 'astro:content'
import { venue } from './format'

export interface Work {
  id: string
  date: string
  title: string
  full: string
  href: string
  external: boolean
  detail: string
  subtitle?: string
  coverage?: string | undefined
  compact?: boolean
}

type Entry = CollectionEntry<'blogs'> | CollectionEntry<'papers'>

function slug({ id, data }: Entry) {
  return data.path ?? id
}

function destination(entry: Entry) {
  const { external } = entry.data
  return { href: external ?? '/' + slug(entry), external: !!external }
}

function byDate(a: { data: { date: string } }, b: { data: { date: string } }) {
  return b.data.date.localeCompare(a.data.date)
}

// Use a single namespace, keeping adjacent links within each archive.
export async function readingPages() {
  const [blogs, papers] = await Promise.all([getCollection('blogs'), getCollection('papers')])
  const used = new Set(['bae', 'map', 'resume', 'index'])
  function pages(collection: Entry[]) {
    const entries = collection.filter((entry) => !entry.data.external).sort(byDate)
    const links = entries.map((entry) => ({
      href: destination(entry).href,
      title:
        entry.collection === 'papers'
          ? (entry.data.shortTitle ?? entry.data.title)
          : entry.data.title,
    }))
    return entries.map((entry, i) => {
      const path = slug(entry)
      if (used.has(path))
        throw new Error('Duplicate or reserved path /' + path + ' for ' + entry.id)
      used.add(path)
      const companion =
        entry.collection === 'papers'
          ? (entry.data.blog ?? blogs.find((post) => post.id === entry.id)?.data.external)
          : undefined
      return {
        params: { slug: path },
        props: { entry, companion, prev: links[i - 1] ?? null, next: links[i + 1] ?? null },
      }
    })
  }
  return [...pages(blogs), ...pages(papers)]
}

// One assignment of publications to islands for the timeline, archives and return links.
export async function loadJournal() {
  const [papers, blogs, news] = await Promise.all([
    getCollection('papers'),
    getCollection('blogs'),
    getCollection('news'),
  ])
  for (const entries of [papers, blogs, news]) {
    entries.sort(byDate)
  }

  function find<T extends { id: string }>(entries: T[], id: string) {
    const entry = entries.find((entry) => entry.id === id)
    if (!entry) throw new Error(`Missing timeline entry: ${id}`)
    return entry
  }

  function paper(
    id: string,
    title: string,
    subtitle: string,
    { milestone }: { milestone?: string } = {},
  ): Work {
    const entry = find(papers, id)
    const { data } = entry
    return {
      id,
      title,
      subtitle,
      full: data.title,
      coverage: data.news?.outlet,
      date: milestone ? find(news, milestone).data.date : data.date,
      detail: venue(data),
      ...destination(entry),
    }
  }
  function post(id: string, title: string, subtitle: string): Work {
    const entry = find(blogs, id)
    const { data } = entry
    return {
      id,
      title,
      subtitle,
      full: data.title,
      date: data.date,
      detail: 'Blog',
      ...destination(entry),
    }
  }
  function project(id: string, title: string, date: string): Work {
    return {
      id,
      title,
      full: title,
      date,
      href: `https://github.com/tdooms/${id}`,
      external: true,
      detail: 'Code',
    }
  }

  function compact(item: Work): Work {
    return { ...item, compact: true }
  }

  function update(id: string, label: string) {
    const { link, external } = find(news, id).data
    return { id, label, link, external }
  }

  // Dates for the early projects are the creation months of their public repositories.
  const topics = [
    {
      id: 'gaming' as const,
      label: 'Gaming',
      island: 'Spawn Point',
      text: [
        'I grew up in Antwerp and wanted to be an architect. Depending on the game, I’d spend hours ',
        { photos: 'at the computer' },
        ' designing houses, laying out entire cities or theorycrafting builds.',
      ],
      work: [],
    },
    {
      id: 'cpp' as const,
      label: 'Tinkering',
      island: 'Foundry Bay',
      text: [
        'I wrote a ray tracer in C++ and got into template metaprogramming. For a while I knew the entire standard library by heart. My team took ',
        update('cscbe', 'third place'),
        ' in Cyber Security Challenge Belgium.',
      ],
      work: [
        project('ini-parser', 'C++ INI parser', '2019-06'),
        project('o4-compiler', 'C compiler', '2020-02'),
      ],
    },
    {
      id: 'learning' as const,
      label: 'Learning',
      island: 'Gradient Pass',
      text: [
        'Neural networks were the first thing I’d seen people build and then have to study like a natural phenomenon. They seemed so fundamental that I wanted to spend my PhD figuring out how they work and why.',
      ],
      work: [
        compact(
          paper(
            'trifecta',
            'Forward-forward networks',
            'Three ways to train deeper networks without backpropagation.',
          ),
        ),
        compact(
          post(
            'questions',
            'Deep learning questions',
            'The questions I had when I first studied neural networks.',
          ),
        ),
        post(
          'medicine',
          'Interpretability and the body',
          'Does a neural network have its own version of an appendix?',
        ),
        paper(
          'tokenized',
          'Tokenized autoencoders',
          'A lookup table frees up the autoencoder to learn context.',
        ),
        paper(
          'simplestories',
          'Simple stories',
          'A library of short stories for training tiny language models.',
        ),
      ],
    },
    {
      id: 'weights' as const,
      label: 'Weights',
      island: 'Bilinear Peaks',
      text: [
        'At MATS, I could see individual pen strokes in the weights of a digit classifier. That work on bilinear layers earned a ',
        update('iclr25', 'spotlight at ICLR'),
        '. I later helped teach an ',
        update('ecml', 'ECML tutorial'),
        ' on the evolution of interpretability.',
      ],
      work: [
        paper(
          'bilinear',
          'Bilinear layers',
          'Which pen strokes tell a network it’s looking at a three?',
        ),
        compact(
          paper(
            'xnets',
            'Deep interpretable models',
            'Tracing a digit through several layers of a neural network.',
          ),
        ),
        post('tensors', 'Tensor networks', 'How to do linear algebra with just dots and lines.'),
        compact(
          paper(
            'similarity',
            'Tensor similarity',
            'Can two networks with different weights do the same thing?',
          ),
        ),
      ],
    },
    {
      id: 'geometry' as const,
      label: 'Geometry',
      island: 'Manifold Arch',
      text: [
        'Ward Gauderis and I share our work on the geometry of language models at ',
        update('compinterp', 'CompInterp'),
        '. I released an ',
        update('bae-explorer', 'interactive viewer'),
        ' for bilinear autoencoder latents. I mentored students with Logan Riggs at ',
        update('mars', 'MARS'),
        ' and ',
        update('mentoring', 'Pivotal'),
        '.',
      ],
      work: [
        paper(
          'bae',
          'Bilinear autoencoders',
          'How to find the shapes of concepts in a language model.',
          { milestone: 'neurips25' },
        ),
        paper(
          'compositional',
          'Compositional interpretability',
          'When do the parts explain what the whole network does?',
        ),
        compact(
          post(
            'bazinga',
            'Bazinga emdash',
            'I spent years mastering the em dash — then came ChatGPT.',
          ),
        ),
      ],
    },
    {
      id: 'life-sciences' as const,
      label: 'Life sciences',
      island: 'Helix Grove',
      text: [
        'I joined ',
        update('fellowship', 'Goodfire'),
        ' and started applying interpretability to the life sciences. ',
        update('evee-time', 'TIME'),
        ' covered my work with Mayo Clinic on genetic variants. I also worked on peptide design with Basecamp Research.',
      ],
      work: [
        post(
          'covariance',
          'Covariance pooling',
          'Which features rise and fall together along a single gene?',
        ),
        paper(
          'evee',
          'Pathogenicity prediction',
          'Can Evo 2 explain why a DNA change might cause disease?',
        ),
        compact(
          post(
            'primer',
            'Steering peptide generation',
            'Steering a model towards several peptide properties at once.',
          ),
        ),
      ],
    },
    {
      id: 'safety' as const,
      label: 'Safety',
      island: 'Cape Sentinel',
      text: ['Can I spot unsafe behaviour inside a model even when its answers look harmless?'],
      work: [
        post(
          'biosecurity',
          'Biosecurity monitoring',
          'How do you screen the proteins an AI agent sees?',
        ),
        compact(
          paper(
            'shaping',
            'Mechanistic shaping',
            'Can I change which concepts a model uses to make a decision?',
          ),
        ),
        post(
          'kimi',
          'Monitoring Kimi K3.1',
          'A monitor that flags misuse with just 1.2% more compute.',
        ),
      ],
    },
  ]

  // The same publications appear by subject on the route and newest first
  // in the indexes. Keep one assignment for both views.
  const route = topics.flatMap(({ id, work }) =>
    work.map((item) => ({ id: item.id, stop: id, item })),
  )
  // Posts and papers sharing a topic ID lead to the same local research page.
  function publication(id: string, date: string, blog = false) {
    const { item, stop } = find(route, id)
    if (!item.subtitle) throw new Error('Missing subtitle for ' + id)
    return {
      stop,
      item: { ...item, date, detail: blog ? 'Blog' : item.detail },
    }
  }

  const archives = [
    {
      id: 'blog',
      title: 'Blog',
      entries: blogs.map(({ data, id }) => publication(id, data.date, true)),
    },
    {
      id: 'papers',
      title: 'Papers',
      entries: papers.map(({ data, id }) => publication(id, data.date)),
    },
  ] as const
  function newsStop({ id, data }: CollectionEntry<'news'>) {
    return topics.find(
      (topic) =>
        topic.text.some((part) => typeof part !== 'string' && 'id' in part && part.id === id) ||
        topic.work.some((item) => item.href === data.link),
    )?.id
  }

  return { topics, archives, news, newsStop }
}
