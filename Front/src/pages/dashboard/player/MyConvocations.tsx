import { useState } from 'react'
import { Link } from 'react-router'
import StatusBadge from '../../../components/common/StatusBadge'
import Icon from '../../../components/common/Icon'
import PlayerBottomNav from './PlayerBottomNav'
import { getMyConvocations, isUpcoming, isDeadlinePassed } from '../../../services/playerService'
import { formatDate } from '../../../utils/dates'
import '../../../styles/espaces.css'

// A37 — Liste des convocations de la joueuse
export default function MyConvocations() {
  const [tab, setTab] = useState('upcoming') // "upcoming" | "past"
  const all = getMyConvocations()
  const upcoming = all.filter(isUpcoming)
  const past = all.filter((c) => !isUpcoming(c)).reverse() // la plus récente d'abord
  const list = tab === 'upcoming' ? upcoming : past

  return (
    <div className="dash-page player-page">
      <header className="dash-head">
        <div>
          <span className="eyebrow">Espace joueuse</span>
          <h1>Mes convocations</h1>
        </div>
      </header>

      <div className="tabs" role="group" aria-label="Période">
        <button
          className={`tab ${tab === 'upcoming' ? 'is-active' : ''}`}
          aria-pressed={tab === 'upcoming'}
          onClick={() => setTab('upcoming')}
        >
          À venir <span>{upcoming.length}</span>
        </button>
        <button
          className={`tab ${tab === 'past' ? 'is-active' : ''}`}
          aria-pressed={tab === 'past'}
          onClick={() => setTab('past')}
        >
          Passées <span>{past.length}</span>
        </button>
      </div>

      {list.length === 0 ? (
        <p className="empty">Aucune convocation {tab === 'upcoming' ? 'à venir' : 'passée'}.</p>
      ) : (
        <ul className="convocation-list">
          {list.map((c) => {
            const d = new Date(`${c.date}T12:00:00`)
            const waiting =
              tab === 'upcoming' && c.response === 'Sans réponse' && !isDeadlinePassed(c)
            return (
              <li key={c.id}>
                <Link
                  to={`/joueuse/convocations/${c.id}`}
                  className={`convocation-card ${waiting ? 'is-waiting' : ''}`}
                >
                  <span className="date-block">
                    <small>{d.toLocaleDateString('fr-FR', { weekday: 'short' })}</small>
                    <strong>{d.getDate()}</strong>
                    <small>{d.toLocaleDateString('fr-FR', { month: 'short' })}</small>
                  </span>
                  <span className="convocation-card__info">
                    <StatusBadge status={c.type} />
                    <strong>{c.title}</strong>
                    <small>
                      <Icon name="clock" size={14} /> {c.time.replace(':', ' h ')} ·{' '}
                      <Icon name="pin" size={14} /> {c.place}
                    </small>
                    {waiting && (
                      <small className="deadline">Répondre avant le {formatDate(c.deadline)}</small>
                    )}
                  </span>
                  <StatusBadge status={c.response} />
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      <PlayerBottomNav />
    </div>
  )
}
