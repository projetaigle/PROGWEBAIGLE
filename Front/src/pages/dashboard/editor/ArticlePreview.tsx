import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Button from '../../../components/common/Button'
import Modal from '../../../components/common/Modal'
import Alert from '../../../components/common/Alert'
import { useToast } from '../../../components/common/useToast'
import StatusBadge from '../../../components/common/StatusBadge'
import Icon from '../../../components/common/Icon'
import { getArticle, saveArticle } from '../../../services/articleService'
import { formatDate } from '../../../utils/dates'
import '../../../styles/espaces.css'

// A26 — Aperçu de l'article tel qu'il apparaîtra sur le site public
export default function ArticlePreview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [article] = useState(() => getArticle(id))
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toast, showToast] = useToast()

  if (!article) {
    return (
      <div className="dash-page">
        <Alert variant="error" title="Article introuvable">
          Cet article n'existe pas ou a été supprimé.
        </Alert>
        <Button variant="light" to="/redactrice/articles">
          <Icon name="back" /> Mes articles
        </Button>
      </div>
    )
  }

  const current = article // ici, l'article existe forcément
  const canSend = article.status === 'Brouillon' || article.status === 'À corriger'
  const complete =
    article.summary.trim() &&
    article.content.trim().length >= 80 &&
    article.image &&
    (article.imageAlt ?? '').trim().length >= 10

  function send() {
    try {
      saveArticle({ ...current, status: 'En validation' })
      navigate('/redactrice/articles', {
        state: { toast: 'Article envoyé en validation. Vous serez notifiée dès sa publication.' },
      })
    } catch (err) {
      setConfirmOpen(false)
      showToast((err as Error).message, 'error')
    }
  }

  return (
    <div className="dash-page">
      <div className="preview-bar">
        <div>
          <Icon name="eye" />
          <span>Aperçu — voici comment l'article apparaîtra sur le site.</span>
          <StatusBadge status={article.status} />
        </div>
        <div className="preview-bar__actions">
          <Button variant="light" to={`/redactrice/articles/${article.id}/modifier`}>
            <Icon name="back" /> Retour à l'édition
          </Button>
          {canSend && (
            <Button
              onClick={() =>
                complete
                  ? setConfirmOpen(true)
                  : showToast(
                      "Complétez le résumé, le contenu, la photo et sa description avant l'envoi.",
                      'error',
                    )
              }
            >
              <Icon name="send" /> Envoyer en validation
            </Button>
          )}
        </div>
      </div>

      <article className="article-preview">
        {/* Vraie balise <img> (et non une image de fond) pour que le texte alternatif soit lu */}
        <figure className="article-preview__figure">
          <div className="article-preview__image">
            {article.image ? (
              <img src={article.image} alt={article.imageAlt ?? ''} />
            ) : (
              <span>Aucune photo</span>
            )}
          </div>
          {article.image && article.imageCredit && <figcaption>{article.imageCredit}</figcaption>}
        </figure>
        <div className="article-preview__body">
          <span className="eyebrow">{article.category}</span>
          <h1>{article.title || 'Sans titre'}</h1>
          <p className="article-preview__meta">
            Par {article.author} · {formatDate(article.updatedAt)}
          </p>
          {article.summary && <p className="article-preview__lead">{article.summary}</p>}
          {article.content
            .split(/\n\s*\n/)
            .filter((p) => p.trim())
            .map((p, i) => (
              <p key={i}>{p}</p>
            ))}
        </div>
      </article>

      <Modal
        open={confirmOpen}
        title="Envoyer en validation ?"
        onClose={() => setConfirmOpen(false)}
        actions={
          <>
            <Button variant="light" onClick={() => setConfirmOpen(false)}>
              Annuler
            </Button>
            <Button onClick={send}>
              <Icon name="send" /> Envoyer
            </Button>
          </>
        }
      >
        <p>
          L'administratrice va relire « {article.title} ». Vous ne pourrez plus le modifier pendant
          la validation.
        </p>
      </Modal>

      {toast}
    </div>
  )
}
