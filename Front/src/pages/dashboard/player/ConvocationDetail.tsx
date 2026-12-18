import { useState, type FormEvent } from 'react'
import { useParams } from 'react-router'
import Button from '../../../components/common/Button'
import Card from '../../../components/common/Card'
import Alert from '../../../components/common/Alert'
import { useToast } from '../../../components/common/useToast'
import StatusBadge from '../../../components/common/StatusBadge'
import Icon from '../../../components/common/Icon'
import PlayerBottomNav from './PlayerBottomNav'
import ResponseChoices from './ResponseChoices'
import {
  getConvocation,
  isUpcoming,
  isDeadlinePassed,
  respondToConvocation,
} from '../../../services/playerService'
import { formatDate, formatDateTime, formatLongDate } from '../../../utils/dates'
import type { ConvocationResponse } from '../../../types/convocation'
import '../../../styles/espaces.css'

// A38 — Détail d'une convocation et réponse de la joueuse
// (A39-A40, partie de Rayan : relances et date limite côté éducatrice)
export default function ConvocationDetail() {
  const { id } = useParams()
  const [convocation, setConvocation] = useState(() => getConvocation(id))
  const [choice, setChoice] = useState<ConvocationResponse | ''>(
    convocation?.response === 'Sans réponse' ? '' : (convocation?.response ?? ''),
  )
  const [comment, setComment] = useState(convocation?.comment ?? '')
  const [error, setError] = useState('')
  const [toast, showToast] = useToast()

  if (!convocation) {
    return (
      <div className="dash-page player-page">
        <Alert variant="error" title="Convocation introuvable">
          Cette convocation n'existe pas.
        </Alert>
        <Button variant="light" to="/joueuse/convocations">
          <Icon name="back" /> Mes convocations
        </Button>
        <PlayerBottomNav />
      </div>
    )
  }

  const current = convocation // ici, la convocation existe forcément
  const closed = !isUpcoming(convocation) || isDeadlinePassed(convocation)
  const changed = choice !== convocation.response || comment.trim() !== (convocation.comment ?? '')

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!choice) {
      setError('Choisissez une réponse.')
      return
    }
    respondToConvocation(current.id, choice, comment.trim())
    setConvocation(getConvocation(current.id))
    showToast('Votre réponse a bien été envoyée à votre éducatrice.')
  }

  return (
    <div className="dash-page player-page">
      <Button variant="link" to="/joueuse/convocations" className="back-btn">
        <Icon name="back" size={16} /> Mes convocations
      </Button>

      <section className="response-hero">
        <StatusBadge status={convocation.type} />
        <h1>{convocation.title}</h1>
        <p>
          {convocation.team} · convoquée par {convocation.coach}
        </p>
      </section>

      <div className="detail-grid">
        <Card>
          <h2 className="side-title">Informations</h2>
          <dl className="meta-list">
            <div>
              <dt>
                <Icon name="calendar" size={16} /> Date
              </dt>
              <dd>{formatLongDate(convocation.date)}</dd>
            </div>
            <div>
              <dt>
                <Icon name="clock" size={16} /> Rendez-vous
              </dt>
              <dd>{convocation.meetTime.replace(':', ' h ')}</dd>
            </div>
            <div>
              <dt>
                <Icon name="clock" size={16} /> Début
              </dt>
              <dd>{convocation.time.replace(':', ' h ')}</dd>
            </div>
            <div>
              <dt>
                <Icon name="pin" size={16} /> Lieu
              </dt>
              <dd>
                {convocation.place}
                <br />
                <small>{convocation.address}</small>
              </dd>
            </div>
            <div>
              <dt>
                <Icon name="bell" size={16} /> Répondre avant le
              </dt>
              <dd>{formatDate(convocation.deadline)}</dd>
            </div>
          </dl>
          {convocation.notes && (
            <div className="notes">
              <strong>Consignes de l'éducatrice</strong>
              <p>{convocation.notes}</p>
            </div>
          )}
        </Card>

        <Card>
          <form className="response-form" onSubmit={submit}>
            <div className="response-form__head">
              <h2 className="side-title">Ma réponse</h2>
              <StatusBadge status={convocation.response} />
            </div>
            {convocation.respondedAt && (
              <p className="field__hint">
                Réponse envoyée le {formatDateTime(convocation.respondedAt)}
              </p>
            )}

            {closed ? (
              <Alert variant="info">
                {isUpcoming(convocation)
                  ? 'La date limite est dépassée : contactez directement votre éducatrice pour tout changement.'
                  : 'Cette convocation est terminée.'}
              </Alert>
            ) : (
              <>
                <ResponseChoices
                  value={choice}
                  onChange={(v) => {
                    setChoice(v)
                    setError('')
                  }}
                />
                {error && <span className="field__error">{error}</span>}
                <label className="field">
                  <span className="field__label">Commentaire pour l'éducatrice (facultatif)</span>
                  <textarea
                    className="field__input"
                    rows={3}
                    maxLength={200}
                    value={comment}
                    placeholder="Ex. : j'arriverai 10 minutes en retard."
                    onChange={(e) => setComment(e.target.value)}
                  />
                </label>
                <Button type="submit" disabled={!changed} className="full-width">
                  <Icon name="check" /> Confirmer ma réponse
                </Button>
              </>
            )}

            {closed && convocation.comment && (
              <p className="my-comment">Votre commentaire : « {convocation.comment} »</p>
            )}
          </form>
        </Card>
      </div>

      {toast}
      <PlayerBottomNav />
    </div>
  )
}
