import { useEffect, useState } from 'react'
import { Button, ButtonBase, Dialog } from '@mui/material'
import type { Media } from '../../data/mockData'

function Player({ media }: { media: Extract<Media, { duree: string }> }) {
  const [mode, setMode] = useState<'cover' | 'external' | 'local' | 'error'>('cover')
  const id = media.youtubeId
  const external = id && /^[\w-]{11}$/.test(id)

  // Cross-origin frames cannot reliably report playback errors. Keep a local option visible.
  useEffect(() => {
    if (mode !== 'external') return
    const fallback = () => setMode('local')
    window.addEventListener('offline', fallback)
    return () => window.removeEventListener('offline', fallback)
  }, [mode])

  if (mode === 'cover')
    return (
      <ButtonBase
        className="video-cover"
        aria-label="Lire la vidéo"
        onClick={() => setMode(external && navigator.onLine ? 'external' : 'local')}
      >
        <img src={media.poster} alt="" />
        <span className="play" aria-hidden>
          ▶
        </span>
        <span className="preview-time" aria-hidden>
          ▶<span />
          00:00 / {media.duree}
        </span>
      </ButtonBase>
    )
  if (mode === 'external')
    return (
      <>
        <iframe
          title={media.titre}
          allow="autoplay; fullscreen"
          allowFullScreen
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`}
        />
        <Button onClick={() => setMode('local')}>Lecture impossible ? Lire la vidéo locale</Button>
      </>
    )
  if (mode === 'error')
    return (
      <div role="alert" className="video-info">
        Vidéo indisponible. Vous pouvez réessayer ou revenir à la galerie.
        <Button onClick={() => setMode('cover')}>Réessayer</Button>
      </div>
    )
  return (
    <>
      <video
        autoFocus
        controls
        autoPlay
        playsInline
        aria-label={media.titre}
        src={media.src}
        onError={() => setMode('error')}
      />
      {external && <small role="status">Lecture de la version locale</small>}
    </>
  )
}

export default function Lightbox({
  media,
  onClose,
  onMove,
}: {
  media: Media
  onClose: () => void
  onMove: (step: number) => void
}) {
  const video = 'duree' in media
  // MUI keeps focus inside the dialog and handles Escape.
  return (
    <Dialog
      open
      onClose={onClose}
      onKeyDown={(event) => {
        // Leave arrow keys to the native video controls.
        if (video || event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          onMove(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
      aria-labelledby="media-title"
      maxWidth={false}
      className="media-dialog"
    >
      <Button className="close-media" onClick={onClose}>
        ×&ensp;Fermer
      </Button>
      {video ? <Player media={media} /> : <img src={media.src} alt={media.alt} />}
      <div className="video-info" aria-live="polite">
        {video && (
          <strong>
            {media.categorie} · {media.duree}
          </strong>
        )}
        <div id="media-title" className={video ? 'video-title' : ''}>
          {media.titre}
        </div>
        {video ? (
          <span>{media.description}</span>
        ) : (
          <>
            <span>{media.legende}</span>
            <small>Crédit : {media.credit}</small>
            <div className="photo-navigation">
              <Button onClick={() => onMove(-1)}>← Précédente</Button>
              <Button onClick={() => onMove(1)}>Suivante →</Button>
            </div>
          </>
        )}
      </div>
    </Dialog>
  )
}
