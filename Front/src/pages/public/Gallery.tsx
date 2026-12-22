import { useEffect, useState } from 'react'
import { Box, Button, ButtonBase, Tab, Tabs } from '@mui/material'
import Lightbox from '../../components/common/Lightbox'
import { useLibrary, youtubeId } from '../../data/mediaLibrary'
import { videos, type Media } from '../../data/mockData'
import './Videos.css'

type TabName = 'photos' | 'videos'

export default function Gallery({ initialTab = 'photos' }: { initialTab?: TabName }) {
  const [tab, setTab] = useState(initialTab)
  const [filter, setFilter] = useState('Tout')
  const [index, setIndex] = useState<number | null>(null)
  const showPhotos = tab === 'photos'
  const { items: rows, albums, error, busy } = useLibrary()
  const [urls, setUrls] = useState<Map<number, string>>(new Map())
  useEffect(() => {
    // Object URLs only live for this visit; IndexedDB retains the original files.
    const files = new Map<number, string>()
    for (const row of rows)
      if (typeof row.source !== 'string') files.set(row.id, URL.createObjectURL(row.source))
    if (files.size) queueMicrotask(() => setUrls(files))
    return () => files.forEach((url) => URL.revokeObjectURL(url))
  }, [rows])
  // Wait for the saved library before exposing cards that could change position.
  const media = (busy ? [] : rows).map((row): Media & { id: number } => {
    const src = typeof row.source === 'string' ? row.source : (urls.get(row.id) ?? '')
    const common = { id: row.id, src, titre: row.title }
    if (row.kind === 'Photo')
      return {
        ...common,
        alt: row.alt,
        legende: row.caption,
        credit: row.credit,
        categorie: row.album,
      }
    const demo = videos.find((v) => v.src === src)
    return {
      ...common,
      description: row.caption,
      categorie: row.youtube ? 'YouTube' : (demo?.categorie ?? 'Vidéo'),
      duree: demo?.duree ?? '',
      poster: demo?.poster ?? '',
      youtubeId: row.youtube ? youtubeId(row.youtube) : demo?.youtubeId,
    }
  })
  // Only photos use category filters.
  const items = media.filter((item) =>
    showPhotos
      ? 'alt' in item && (filter === 'Tout' || item.categorie === filter)
      : 'duree' in item,
  )

  return (
    <Box component="main" className="gallery">
      <header>
        <div className="gallery-width">
          <strong>Galerie</strong>
          <h1>
            Nos émotions en
            <br />
            images.
          </h1>
          <p>Matchs, entraînements et moments de vie : plongez dans le quotidien du club.</p>
        </div>
      </header>
      <div className="gallery-width">
        <Tabs value={tab} onChange={(_, value: TabName) => setTab(value)} aria-label="Galerie">
          <Tab id="tab-photos" aria-controls="gallery-panel" value="photos" label="Photos" />
          <Tab id="tab-videos" aria-controls="gallery-panel" value="videos" label="Vidéos" />
        </Tabs>
        <div role="tabpanel" id="gallery-panel" aria-labelledby={'tab-' + tab}>
          {showPhotos && (
            <div className="gallery-filters">
              {['Tout', ...albums].map((label) => (
                <Button
                  sx={{ overflowWrap: 'anywhere' }}
                  key={label}
                  aria-pressed={filter === label}
                  onClick={() => setFilter(label)}
                >
                  {label}
                </Button>
              ))}
            </div>
          )}
          {busy && <p role="status">Chargement de la galerie…</p>}
          {error && <p role="alert">{error}</p>}
          {!busy && !items.length && (
            <p role="status">Cet album ne contient pas encore de photos.</p>
          )}
          <div className={showPhotos ? 'photo-grid' : 'video-grid'}>
            {items.map((item, position) => (
              <ButtonBase
                key={item.id}
                className="media-card"
                aria-haspopup="dialog"
                onClick={() => setIndex(position)}
              >
                {'duree' in item ? (
                  <>
                    <span className="video-cover">
                      {item.poster && <img loading="lazy" src={item.poster} alt="" />}
                      <span className="play" aria-hidden>
                        ▶
                      </span>
                      <b>Lire la vidéo</b>
                    </span>
                    <span className="video-info">
                      <strong>
                        {item.categorie}
                        {item.duree && ' · ' + item.duree}
                      </strong>
                      <span className="video-title">{item.titre}</span>
                      <span>{item.description}</span>
                      <b>Regarder&ensp;→</b>
                    </span>
                  </>
                ) : (
                  <>
                    <img loading="lazy" src={item.src || undefined} alt={item.alt} />
                    <b>{item.titre}</b>
                  </>
                )}
              </ButtonBase>
            ))}
          </div>
        </div>
      </div>
      {/* Unmount the player on close to stop playback. */}
      {index !== null && (
        <Lightbox
          media={items[index]}
          onClose={() => setIndex(null)}
          onMove={(step) => setIndex((index + step + items.length) % items.length)}
        />
      )}
    </Box>
  )
}
