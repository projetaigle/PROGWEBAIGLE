import { useState } from 'react'
import { Box, Button, ButtonBase, Tab, Tabs } from '@mui/material'
import Lightbox from '../../components/common/Lightbox'
import { photos, videos, type Media } from '../../data/mockData'
import './Videos.css'

type TabName = 'photos' | 'videos'

export default function Gallery({ initialTab = 'photos' }: { initialTab?: TabName }) {
  const [tab, setTab] = useState(initialTab)
  const [filter, setFilter] = useState('Tout')
  const [selected, setSelected] = useState<Media | null>(null)
  const showPhotos = tab === 'photos'
  // Only photos use category filters.
  const items = showPhotos
    ? photos.filter((photo) => filter === 'Tout' || photo.categorie === filter)
    : videos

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
              {['Tout', 'Matchs', 'Entraînements', 'Vie du club'].map((label) => (
                <Button
                  key={label}
                  aria-pressed={filter === label}
                  onClick={() => setFilter(label)}
                >
                  {label}
                </Button>
              ))}
            </div>
          )}
          <div className={showPhotos ? 'photo-grid' : 'video-grid'}>
            {items.map((item) => (
              <ButtonBase
                key={item.src}
                className="media-card"
                aria-haspopup="dialog"
                onClick={() => setSelected(item)}
              >
                {'duree' in item ? (
                  <>
                    <span className="video-cover">
                      {/* Show a frame from the local clip without starting playback. */}
                      <video
                        muted
                        playsInline
                        preload="metadata"
                        aria-hidden="true"
                        src={item.src + '#t=1'}
                      />
                      <span className="play" aria-hidden>
                        ▶
                      </span>
                      <b>Lire la vidéo</b>
                    </span>
                    <span className="video-info">
                      <strong>
                        {item.categorie} · {item.duree}
                      </strong>
                      <span className="video-title">{item.titre}</span>
                      <b>Regarder&ensp;→</b>
                    </span>
                  </>
                ) : (
                  <>
                    <img loading="lazy" src={item.src} alt={item.alt} />
                    <b>{item.titre}</b>
                  </>
                )}
              </ButtonBase>
            ))}
          </div>
        </div>
      </div>
      {/* Unmount the player on close to stop playback. */}
      {selected && <Lightbox media={selected} onClose={() => setSelected(null)} />}
    </Box>
  )
}
