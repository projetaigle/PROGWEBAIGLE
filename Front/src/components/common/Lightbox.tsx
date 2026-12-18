import { useState } from 'react'
import { Button, ButtonBase, Dialog } from '@mui/material'
import type { Media } from '../../data/mockData'

export default function Lightbox({ media, onClose }: { media: Media; onClose: () => void }) {
  const [playing, setPlaying] = useState(false)
  const video = 'duree' in media
  // MUI keeps focus inside the dialog and handles Escape.
  return (
    <Dialog
      open
      onClose={onClose}
      aria-labelledby="media-title"
      maxWidth={false}
      className="media-dialog"
    >
      <Button className="close-media" onClick={onClose}>
        ×&ensp;Fermer
      </Button>
      {video ? (
        playing ? (
          <video autoFocus controls autoPlay playsInline aria-label={media.titre} src={media.src} />
        ) : (
          <ButtonBase
            className="video-cover"
            aria-label="Lire la vidéo"
            onClick={() => setPlaying(true)}
          >
            <video
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
              src={media.src + '#t=1'}
            />
            <span className="play" aria-hidden>
              ▶
            </span>
            <span className="preview-time" aria-hidden>
              ▶<span />
              00:00 / {media.duree}
            </span>
          </ButtonBase>
        )
      ) : (
        <img src={media.src} alt={media.alt} />
      )}
      <div className="video-info">
        {video && (
          <strong>
            {media.categorie} · {media.duree}
          </strong>
        )}
        <div id="media-title" className={video ? 'video-title' : ''}>
          {media.titre}
        </div>
      </div>
    </Dialog>
  )
}
