import { useState } from 'react'
import { Link } from 'react-router'
import Button from '../../../components/common/Button'
import Card from '../../../components/common/Card'
import Modal from '../../../components/common/Modal'
import Alert from '../../../components/common/Alert'
import { useToast } from '../../../components/common/useToast'
import StatusBadge from '../../../components/common/StatusBadge'
import Icon from '../../../components/common/Icon'
import PlayerBottomNav from './PlayerBottomNav'
import ResponseChoices from './ResponseChoices'
import { currentPlayer } from '../../../data/playerData'
import {
  getMyConvocations,
  isUpcoming,
  isDeadlinePassed,
  respondToConvocation,
} from '../../../services/playerService'
import { formatDate, formatLongDate } from '../../../utils/dates'
import type { ConvocationResponse } from '../../../types/convocation'
import '../../../styles/espaces.css'

// A36 — Accueil de la joueuse
export default function PlayerHome() {
  const [convocations, setConvocations] = useState(getMyConvocations)
  const [absentOpen, setAbsentOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [toast, showToast] = useToast()

  const upcoming = convocations.filter(isUpcoming)
  const next = upcoming[0]
  const others = upcoming.slice(1, 4)
  const pending = upcoming.filter(
    (c) => c.response === 'Sans réponse' && !isDeadlinePassed(c),
  ).length

  function answer(response: ConvocationResponse, comment = '') {
    if (!next) return
    respondToConvocation(next.id, response, comment)
    setConvocations(getMyConvocations())
    showToast(`Réponse enregistrée : ${response}`)
  }

  function onChoose(response: ConvocationResponse) {
    if (!next) return
    // Pour une absence, on propose d'indiquer la raison à l'éducatrice
    if (response === 'Absente') {
      setReason(next.comment ?? '')
      setAbsentOpen(true)
    } else {
      answer(response, next.comment) // on garde le commentaire déjà écrit
    }
  }

  function confirmAbsent() {
    answer('Absente', reason.trim())
    setAbsentOpen(false)
  }

  return (
    <div className="dash-page player-page">
      <header className="dash-head">
        <div>
          <span className="eyebrow">
            {currentPlayer.team} · n° {currentPlayer.number}
          </span>
          <h1>Bonjour {currentPlayer.firstName}</h1>
          <p>
            {pending > 0
              ? 'Une nouvelle convocation vous attend.'
              : 'Vous êtes à jour dans vos réponses.'}
          </p>
        </div>
      </header>

      {pending > 1 && (
        <Alert variant="warning">
          {pending} convocations attendent votre réponse.{' '}
          <Link to="/joueuse/convocations">Les voir</Link>
        </Alert>
      )}

      {next ? (
        <section className="player-callout" aria-labelledby="next-title">
          <div className="player-callout__top">
            <span className="eyebrow">Prochaine convocation</span>
            <StatusBadge status={next.type} />
          </div>
          <h2 id="next-title">{next.title}</h2>
          <ul className="event-meta">
            <li>
              <Icon name="calendar" /> {formatLongDate(next.date)}
            </li>
            <li>
              <Icon name="clock" /> Coup d'envoi {next.time.replace(':', ' h ')} · RDV{' '}
              {next.meetTime.replace(':', ' h ')}
            </li>
            <li>
              <Icon name="pin" /> {next.place}
            </li>
          </ul>

          {isDeadlinePassed(next) ? (
            <p className="callout-note">
              La date limite de réponse est dépassée. Votre réponse :{' '}
              <strong>{next.response}</strong>.
            </p>
          ) : (
            <>
              <p className="callout-note">
                {next.response === 'Sans réponse'
                  ? `Répondez avant le ${formatDate(next.deadline)}.`
                  : `Votre réponse : ${next.response}. Vous pouvez la modifier jusqu'au ${formatDate(next.deadline)}.`}
              </p>
              <ResponseChoices value={next.response} onChange={onChoose} dark />
            </>
          )}

          <Link className="callout-link" to={`/joueuse/convocations/${next.id}`}>
            Voir le détail <Icon name="arrow" size={16} />
          </Link>
        </section>
      ) : (
        <Card className="empty-card">
          <Icon name="calendar" size={28} />
          <p>Aucune convocation à venir pour le moment.</p>
        </Card>
      )}

      {others.length > 0 && (
        <Card className="panel">
          <div className="panel__head">
            <h2>Ensuite</h2>
            <Button variant="link" to="/joueuse/convocations">
              Toutes mes convocations <Icon name="arrow" />
            </Button>
          </div>
          <ul className="row-list">
            {others.map((c) => (
              <li key={c.id}>
                <Link to={`/joueuse/convocations/${c.id}`} className="row-link">
                  <strong>{c.title}</strong>
                  <small>
                    {formatLongDate(c.date)} · {c.time.replace(':', ' h ')}
                  </small>
                </Link>
                <StatusBadge status={c.response} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal
        open={absentOpen}
        title="Vous serez absente"
        onClose={() => setAbsentOpen(false)}
        actions={
          <>
            <Button variant="light" onClick={() => setAbsentOpen(false)}>
              Annuler
            </Button>
            <Button onClick={confirmAbsent}>Confirmer ma réponse</Button>
          </>
        }
      >
        <label className="field">
          <span className="field__label">Raison (facultatif)</span>
          <textarea
            className="field__input"
            rows={3}
            maxLength={200}
            value={reason}
            placeholder="Ex. : blessure, examen, déplacement…"
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
      </Modal>

      {toast}
      <PlayerBottomNav />
    </div>
  )
}
