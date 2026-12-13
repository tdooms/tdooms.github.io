import indexFiles from './index-files.json'
import { BASE, NAME } from './manifest'

// Native same-origin preloads without a crossorigin attribute use no-cors
// with credentials. WebKit downloads them twice if the fetch modes differ.
export const localIndex = import.meta.env.VITE_LOCAL_INDEX === true
export const isLocal = (path: string) => localIndex && indexFiles.includes(path)
export const dataUrl = (path: string): string => {
  const origin = isLocal(path) ? '' : import.meta.env.VITE_DATA_URL
  return `${origin}/${BASE}/${NAME}/${path}`
}

export const padId = (id: number | string): string => String(id).padStart(5, '0')
