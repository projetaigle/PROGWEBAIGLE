import { useEffect, useState } from 'react'
import { photos, videos } from './mockData'

export type Kind = 'Photo' | 'Vidéo'
export type Item = {
  id: number
  kind: Kind
  source: string | File
  title: string
  alt: string
  caption: string
  credit: string
  album: string
  youtube?: string
}
export const empty: Item = {
  id: 0,
  kind: 'Photo',
  source: '',
  title: '',
  alt: '',
  caption: '',
  credit: '',
  album: '',
}
type Library = { albums: string[]; items: Item[] }
const initial: Library = {
  albums: ['Matchs', 'Entraînements', 'Vie du club'],
  items: [
    ...photos.map((p, i) => ({
      ...empty,
      id: i + 1,
      source: p.src,
      title: p.titre,
      alt: p.alt,
      caption: p.legende,
      credit: p.credit,
      album: p.categorie,
    })),
    ...videos.map((v, i): Item => ({
      ...empty,
      id: photos.length + i + 1,
      kind: 'Vidéo',
      source: v.src,
      title: v.titre,
      caption: v.description,
    })),
  ],
}

// Only the extracted ID is passed to the embed, never the submitted URL.
export function youtubeId(input: string) {
  try {
    const url = new URL(input)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return
    const host = url.hostname.replace(/^www\./, '')
    let id
    if (host === 'youtu.be') id = url.pathname.slice(1)
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      id =
        url.pathname === '/watch'
          ? url.searchParams.get('v')
          : url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})\/?$/)?.[1]
    }
    if (id && /^[\w-]{11}$/.test(id)) return id
  } catch {
    return
  }
}

// IndexedDB preserves File objects across reloads. Commit album and photo changes together.
function storage(next?: Library) {
  return new Promise<Library>((resolve, reject) => {
    const request = indexedDB.open('aiglonnes-media-demo', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('library')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction('library', next ? 'readwrite' : 'readonly')
      const store = tx.objectStore('library')
      const read = next ? undefined : store.get('current')
      if (next) store.put(next, 'current')
      tx.oncomplete = () => resolve(next ?? read?.result ?? initial)
      tx.onabort = () => reject(tx.error)
      db.close()
    }
  })
}

export function useLibrary() {
  const [library, setLibrary] = useState(initial)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    storage()
      .then((data) => {
        if (active) setLibrary(data)
      })
      .catch(() => {
        if (active) setError('Stockage local indisponible. Données de démonstration affichées.')
      })
      .finally(() => {
        if (active) setBusy(false)
      })
    return () => {
      active = false
    }
  }, [])
  async function commit(next: Library) {
    if (busy) return false
    setBusy(true)
    try {
      await storage(next)
      setLibrary(next)
      setError('')
      return true
    } catch {
      setError('Enregistrement impossible. Vérifiez le stockage disponible dans ce navigateur.')
      return false
    } finally {
      setBusy(false)
    }
  }
  return { ...library, busy, error, commit }
}
