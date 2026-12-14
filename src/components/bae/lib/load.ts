import { parseIPC } from './arrow'
import { dataUrl, isLocal, padId } from './data'
import { dequantize, type ClusterMap, type ManifoldFeather } from './manifold'
import type { Composite, Index, Meta, Selection } from './types'

async function request(path: string, signal: AbortSignal, optional = false) {
  const url = dataUrl(path)
  // WebKit only reuses a same-origin preload if the fetch modes match.
  const response = await fetch(
    url,
    isLocal(path) ? { signal, mode: 'no-cors', credentials: 'include' } : { signal },
  )
  if (!response.ok && !(optional && response.status === 404)) {
    throw new Error(`${response.status} ${response.statusText} — ${url}`)
  }
  return response
}

async function json<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await request(path, signal)
  return response.json()
}

async function feather<T>(path: string, signal: AbortSignal) {
  const response = await request(path, signal)
  return parseIPC<T>(await response.arrayBuffer())
}

// Only a missing annotation file is optional. Malformed data is a load error.
async function clusters(path: string, signal: AbortSignal): Promise<ClusterMap | null> {
  const response = await request(path, signal, true)
  return response.status === 404 ? null : response.json()
}

interface IndexColumns {
  latent_id: Uint32Array
  density: Float32Array
  eff_rank: Float32Array
  importance: Float32Array
  support: Uint16Array
  umap_x: Float32Array
  umap_y: Float32Array
}

export async function loadIndex(signal: AbortSignal): Promise<Index> {
  const [cols, { labels }, clustered] = await Promise.all([
    feather<IndexColumns>('index.feather', signal),
    json<{ labels: Index['labels'] }>('curated.json', signal),
    json<number[]>('clusters.json', signal),
  ])
  const count = cols.latent_id?.length
  if (!count) throw new Error('Atlas index contains no composites')
  const names = [
    'latent_id',
    'density',
    'eff_rank',
    'importance',
    'support',
    'umap_x',
    'umap_y',
  ] as const
  for (const name of names) {
    const column = cols[name]
    if (!column || column.length !== count || !column.every(Number.isFinite)) {
      throw new Error(`Invalid index column: ${name}`)
    }
  }
  if (
    !cols.latent_id.every((id) => Number.isSafeInteger(id) && id >= 0) ||
    new Set(cols.latent_id).size !== count
  ) {
    throw new Error('Index composite IDs must be unique nonnegative integers')
  }
  const composites: Composite[] = Array.from(cols.latent_id, (id, i) => ({
    id: Number(id),
    density: cols.density[i]!,
    rank: cols.eff_rank[i]!,
    importance: cols.importance[i]!,
    support: cols.support[i]!,
    umap: [cols.umap_x[i]!, cols.umap_y[i]!],
  }))

  const byId = new Map(composites.map((row) => [row.id, row]))
  // Search and the curated list must only offer links to real composites.
  if (!labels || typeof labels !== 'object' || Array.isArray(labels))
    throw new Error('Missing composite labels')
  for (const [id, label] of Object.entries(labels)) {
    if (!byId.has(Number(id)) || String(Number(id)) !== id || typeof label !== 'string')
      throw new Error(`Invalid label for composite ${id}`)
  }
  if (!Array.isArray(clustered) || !clustered.every((id) => byId.has(id)))
    throw new Error('Invalid clustered composite IDs')
  return { labels, clustered, composites, byId }
}

type Vocabulary = Record<string, string>

export async function loadSelection(
  index: Index,
  composite: Composite,
  signal: AbortSignal,
  vocab?: Vocabulary,
): Promise<Selection> {
  const path = `latent_${padId(composite.id)}`
  const [tokens, meta, columns, map] = await Promise.all([
    vocab ?? json<Vocabulary>('vocab.json', signal),
    json<Meta>(`${path}.json`, signal),
    feather<ManifoldFeather>(`${path}.feather`, signal),
    clusters(`${path}.cluster.json`, signal),
  ])
  signal.throwIfAborted()
  if (meta.latent_id !== composite.id)
    throw new Error(`Expected composite ${composite.id}, received ${meta.latent_id}`)
  const { counts, edges } = meta.histogram
  if (edges.length !== counts.length + 1)
    throw new Error(`Histogram has ${counts.length} counts but ${edges.length} edges`)
  if (
    !counts.length ||
    !counts.every((n) => Number.isFinite(n) && n >= 0) ||
    !edges.every((e, i) => Number.isFinite(e) && (i === 0 || e > edges[i - 1]!))
  )
    throw new Error('Invalid histogram counts or boundaries')
  if (
    !Array.isArray(meta.neighbours) ||
    !meta.neighbours.every(
      (pair) => Array.isArray(pair) && index.byId.has(pair[0]) && Number.isFinite(pair[1]),
    )
  )
    throw new Error('Invalid composite neighbours')
  return {
    composite,
    meta,
    points: dequantize(columns, meta, tokens, map),
    labels: index.labels,
    total: index.composites.length,
  }
}
