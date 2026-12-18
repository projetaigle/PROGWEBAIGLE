import { Link } from 'react-router'
import Icon from '../../../components/common/Icon'
import { clubNotice, currentPlayer } from '../../../data/playerData'
import { getMyConvocations, isUpcoming, isDeadlinePassed } from '../../../services/playerService'
import { formatDayMonth, formatShortDateTime } from '../../../utils/dates'
import type { Convocation } from '../../../types/convocation'
import '../../../styles/espaces.css'

// Texte du badge en haut à gauche de la grande bannière
function calloutBadge(c: Convocation): string {
  const waiting = c.response === 'Sans réponse' && !isDeadlinePassed(c)
  if (c.modified && waiting) return 'Modifiée · réponse attendue'
  if (waiting) return 'Réponse attendue'
  if (c.modified) return 'Modifiée'
  return `Votre réponse : ${c.response}`
}

// A36 — Accueil de la joueuse (maquette Figma)
export default function PlayerHome() {
  const upcoming = getMyConvocations().filter(isUpcoming)
  const next = upcoming[0]
  const others = upcoming.slice(1, 4)
  const pending = upcoming.some((c) => c.response === 'Sans réponse' && !isDeadlinePassed(c))

  return (
    <div className="dash-page">
      <header className="dash-head">
        <div>
          <span className="eyebrow">Espace joueuse</span>
          <h1>Bonjour, {currentPlayer.firstName}.</h1>
          <p>
            {pending
              ? 'Une nouvelle convocation vous attend.'
              : 'Vous êtes à jour dans vos réponses.'}
          </p>
        </div>
      </header>

      {next ? (
        <section className="hero-callout" aria-labelledby="next-title">
          <div className="hero-callout__top">
            <span className="hero-callout__badge">{calloutBadge(next)}</span>
            {!isDeadlinePassed(next) && (
              <small>Avant {formatShortDateTime(next.deadline, next.deadlineTime)}</small>
            )}
          </div>

          <span className="eyebrow">
            {next.competition ?? next.type} · {next.team}
          </span>
          <h2 id="next-title">{next.title.replace(' — ', ' vs ')}</h2>
          <ul className="hero-callout__meta">
            <li>
              <Icon name="calendar" size={18} /> {formatShortDateTime(next.date, next.time)}
            </li>
            <li>
              <Icon name="pin" size={18} /> {next.place}
            </li>
          </ul>

          <Link className="btn btn--primary btn--lg" to={`/joueuse/convocations/${next.id}`}>
            {next.response === 'Sans réponse' && !isDeadlinePassed(next)
              ? 'Répondre à la convocation'
              : 'Voir la convocation'}{' '}
            <Icon name="arrow" size={18} />
          </Link>
        </section>
      ) : (
        <section className="card empty-card">
          <Icon name="calendar" size={28} />
          <p>Aucune convocation à venir pour le moment.</p>
        </section>
      )}

      <div className="player-grid">
        <section className="card panel--flush">
          <div className="panel__head">
            <h2>À venir</h2>
          </div>
          {others.length === 0 ? (
            <p className="empty">Rien d'autre de prévu pour l'instant.</p>
          ) : (
            <ul className="upcoming-list">
              {others.map((c) => (
                <li key={c.id}>
                  <Link to={`/joueuse/convocations/${c.id}`} className="upcoming-row">
                    <span className="upcoming-row__day">{formatDayMonth(c.date)}</span>
                    <span className="upcoming-row__text">
                      <strong>{c.title}</strong>
                      <small>{formatShortDateTime(c.date, c.time)}</small>
                    </span>
                    <Icon name="chevron" size={20} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="notice">
          <Icon name="bell" size={20} />
          <div>
            <strong>Information importante</strong>
            <p>{clubNotice}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
