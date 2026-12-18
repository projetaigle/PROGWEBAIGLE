import { useState } from 'react'
import { Link } from 'react-router'
import Icon from '../../../components/common/Icon'
import {
  getMyConvocations,
  getStatus,
  type ConvocationStatus,
} from '../../../services/playerService'
import { formatShortDateTime } from '../../../utils/dates'
import '../../../styles/espaces.css'

const STATUSES: ConvocationStatus[] = [
  'Sans réponse',
  'Présente',
  'Absente',
  'À confirmer',
  'Clôturée',
]

// Couleur de la pastille de statut
const STATUS_COLORS: Record<ConvocationStatus, string> = {
  'Sans réponse': 'orange',
  Présente: 'green',
  Absente: 'coral',
  'À confirmer': 'blue',
  Clôturée: 'grey',
}

// A37 — Liste des convocations de la joueuse (maquette Figma)
export default function MyConvocations() {
  const [query, setQuery] = useState('')
  const [team, setTeam] = useState('')
  const [status, setStatus] = useState('')

  const all = getMyConvocations()
  const teams = [...new Set(all.map((c) => c.team))]

  const q = query.trim().toLowerCase()
  const list = all.filter(
    (c) =>
      (!q || `${c.title} ${c.place} ${c.type}`.toLowerCase().includes(q)) &&
      (!team || c.team === team) &&
      (!status || getStatus(c) === status),
  )

  return (
    <div className="dash-page">
      <header className="dash-head">
        <div>
          <span className="eyebrow">Mon espace</span>
          <h1>Mes convocations</h1>
          <p>Consultez et répondez à vos convocations.</p>
        </div>
      </header>

      <div className="filter-bar">
        <label className="search">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Rechercher..."
            aria-label="Rechercher une convocation"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          className="filter-select"
          aria-label="Filtrer par équipe"
          value={team}
          onChange={(e) => setTeam(e.target.value)}
        >
          <option value="">Toutes les équipes</option>
          {teams.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          className="filter-select"
          aria-label="Filtrer par statut"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table className="data-table call-table">
          <thead>
            <tr>
              <th scope="col">Convocation</th>
              <th scope="col">Équipe</th>
              <th scope="col">Date &amp; lieu</th>
              <th scope="col">Réponse avant</th>
              <th scope="col">Statut</th>
              <th scope="col">
                <span className="visually-hidden">Ouvrir</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="empty">
                  Aucune convocation ne correspond à votre recherche.
                </td>
              </tr>
            )}
            {list.map((c) => {
              const s = getStatus(c)
              return (
                <tr key={c.id}>
                  <td>
                    <span className="call-title">
                      <span
                        className={`call-icon ${c.type === 'Match' ? 'call-icon--match' : ''}`}
                        aria-hidden="true"
                      >
                        <Icon name={c.type === 'Match' ? 'home' : 'calendar'} size={20} />
                      </span>
                      <span>
                        {/* Le lien s'étend sur toute la ligne (voir .call-link::after) */}
                        <Link to={`/joueuse/convocations/${c.id}`} className="call-link">
                          {c.title}
                        </Link>
                        <small>
                          {c.type}
                          {c.modified && <span className="tag">Modifiée</span>}
                        </small>
                      </span>
                    </span>
                  </td>
                  <td>{c.team}</td>
                  <td>
                    <strong className="cell-main">{formatShortDateTime(c.date, c.time)}</strong>
                    <small className="cell-sub">{c.place}</small>
                  </td>
                  <td className="cell-deadline">
                    {formatShortDateTime(c.deadline, c.deadlineTime)}
                  </td>
                  <td>
                    <span className={`pill pill--${STATUS_COLORS[s]}`}>{s}</span>
                  </td>
                  <td className="align-right">
                    <Icon name="chevron" size={20} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
