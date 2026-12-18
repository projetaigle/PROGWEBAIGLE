import { useState, type ChangeEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import Button from '../../../components/common/Button'
import Card from '../../../components/common/Card'
import Modal from '../../../components/common/Modal'
import Alert from '../../../components/common/Alert'
import { useToast } from '../../../components/common/useToast'
import StatusBadge from '../../../components/common/StatusBadge'
import Icon from '../../../components/common/Icon'
import { getArticle, saveArticle } from '../../../services/articleService'
import { formatDate } from '../../../utils/dates'
import type { Article, ArticleCategory, ArticleStatus } from '../../../types/article'
import '../../../styles/espaces.css'

const CATEGORIES: ArticleCategory[] = ['Match', 'Entraînement', 'Club']
const SUMMARY_MAX = 200
const CONTENT_MIN = 80
const IMAGE_MAX_MB = 1.5
// Règle de téléversement (à reprendre dans la documentation) : JPG, PNG ou WebP, 1,5 Mo maximum
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const emptyArticle: Article = {
  title: '',
  category: 'Match',
  summary: '',
  content: '',
  image: '',
  imageAlt: '',
  imageCredit: '',
  status: 'Brouillon',
  feedback: '',
}

// Message affiché quand l'article n'est plus modifiable
const LOCKED_MESSAGES: Partial<Record<ArticleStatus, { title: string; text: string }>> = {
  'En validation': {
    title: 'Article en cours de validation',
    text: "L'administratrice relit votre article. Vous pourrez le modifier s'il vous est renvoyé en correction.",
  },
  Publié: {
    title: 'Article publié',
    text: "Cet article est en ligne. Contactez l'administratrice pour le modifier.",
  },
  Archivé: { title: 'Article archivé', text: "Cet article n'est plus affiché sur le site." },
}

// Vérifie le formulaire. full = true pour l'envoi en validation (tous les champs requis).
type FormErrors = Partial<Record<'title' | 'summary' | 'content' | 'image' | 'imageAlt', string>>

function validate(form: Article, full: boolean): FormErrors {
  const errors: FormErrors = {}
  if (form.title.trim().length < 5) errors.title = 'Le titre doit contenir au moins 5 caractères.'
  if (full) {
    if (!form.summary.trim()) errors.summary = 'Le résumé est obligatoire.'
    if (form.content.trim().length < CONTENT_MIN)
      errors.content = `Le contenu doit contenir au moins ${CONTENT_MIN} caractères.`
    if (!form.image) errors.image = "Ajoutez une photo pour illustrer l'article."
    else if (form.imageAlt.trim().length < 10)
      errors.imageAlt = 'Décrivez la photo en quelques mots (10 caractères minimum).'
  }
  return errors
}

// A24-A25 (créer / modifier) · A27 (image) · A28 (envoi en validation)
export default function ArticleEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const existing = id ? getArticle(id) : null

  // { ...emptyArticle, ...existing } : complète les anciens articles sans texte alternatif
  const [form, setForm] = useState<Article>({ ...emptyArticle, ...existing })
  const [errors, setErrors] = useState<FormErrors>({})
  const [dirty, setDirty] = useState(false)
  const [modal, setModal] = useState<'send' | 'leave' | null>(null)
  const [toast, showToast] = useToast()

  if (id && !existing) {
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

  // Seuls les brouillons et les articles « À corriger » sont modifiables par la rédactrice
  const locked = form.status !== 'Brouillon' && form.status !== 'À corriger'

  function update<K extends keyof Article>(field: K, value: Article[K]) {
    setForm((f) => ({ ...f, [field]: value }))
    setDirty(true)
    if (field in errors) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function onImageChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // permet de reprendre le même fichier
    if (!file) return
    if (!IMAGE_TYPES.includes(file.type)) {
      setErrors((er) => ({
        ...er,
        image: 'Format non accepté : choisissez une image JPG, PNG ou WebP.',
      }))
      return
    }
    if (file.size > IMAGE_MAX_MB * 1024 * 1024) {
      setErrors((er) => ({ ...er, image: `L'image ne doit pas dépasser ${IMAGE_MAX_MB} Mo.` }))
      return
    }
    const reader = new FileReader()
    reader.onload = () => update('image', reader.result as string)
    reader.onerror = () =>
      setErrors((er) => ({
        ...er,
        image: 'Impossible de lire ce fichier. Réessayez avec une autre image.',
      }))
    reader.readAsDataURL(file)
  }

  // Enregistre et renvoie l'article (ou null en cas d'erreur)
  function save(status: ArticleStatus) {
    try {
      const saved = saveArticle({ ...form, status })
      setForm(saved)
      setDirty(false)
      return saved
    } catch (err) {
      showToast((err as Error).message, 'error')
      return null
    }
  }

  function saveDraft() {
    const errs = validate(form, false)
    setErrors(errs)
    if (Object.keys(errs).length)
      return showToast("Donnez un titre à l'article pour l'enregistrer.", 'error')
    // Un article « À corriger » garde ce statut tant qu'il n'est pas renvoyé
    if (save(form.status === 'À corriger' ? 'À corriger' : 'Brouillon'))
      showToast('Brouillon enregistré')
  }

  function preview() {
    const errs = validate(form, false)
    setErrors(errs)
    if (Object.keys(errs).length)
      return showToast("Donnez un titre à l'article pour le prévisualiser.", 'error')
    const saved = locked ? form : save(form.status)
    if (saved) navigate(`/redactrice/articles/${saved.id}/apercu`)
  }

  function askSend() {
    const errs = validate(form, true)
    setErrors(errs)
    if (Object.keys(errs).length)
      return showToast("Certains champs sont à compléter avant l'envoi.", 'error')
    setModal('send')
  }

  function confirmSend() {
    if (save('En validation')) {
      navigate('/redactrice/articles', {
        state: { toast: 'Article envoyé en validation. Vous serez notifiée dès sa publication.' },
      })
    } else {
      setModal(null)
    }
  }

  function leave() {
    if (dirty) setModal('leave')
    else navigate('/redactrice/articles')
  }

  return (
    <div className="dash-page">
      <header className="dash-head">
        <div>
          <button className="back-link" onClick={leave}>
            <Icon name="back" size={16} /> Mes articles
          </button>
          <h1>{form.id ? "Modifier l'article" : 'Nouvel article'}</h1>
        </div>
      </header>

      {form.status === 'À corriger' && form.feedback && (
        <Alert variant="warning" title="Commentaire de l'administratrice">
          {form.feedback}
        </Alert>
      )}
      {locked && (
        <Alert variant="info" title={LOCKED_MESSAGES[form.status]?.title}>
          {LOCKED_MESSAGES[form.status]?.text}
        </Alert>
      )}

      <div className="editor-grid">
        <Card className="editor-form">
          <fieldset disabled={locked}>
            <label className="field">
              <span className="field__label">Titre *</span>
              <input
                className="field__input"
                value={form.title}
                maxLength={90}
                placeholder="Ex. : Victoire 3-1 face à Villeurbanne"
                onChange={(e) => update('title', e.target.value)}
                aria-invalid={!!errors.title}
              />
              {errors.title && <span className="field__error">{errors.title}</span>}
            </label>

            <label className="field">
              <span className="field__label">Catégorie *</span>
              <select
                className="field__input"
                value={form.category}
                onChange={(e) => update('category', e.target.value as ArticleCategory)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>

            <div className="field">
              <span className="field__label">Photo principale *</span>
              {form.image ? (
                <div className="image-preview" style={{ backgroundImage: `url(${form.image})` }}>
                  {!locked && (
                    <div className="image-preview__actions">
                      <label className="btn btn--light">
                        <Icon name="image" /> Modifier l'image
                        <input
                          type="file"
                          accept={IMAGE_TYPES.join(',')}
                          hidden
                          onChange={onImageChange}
                        />
                      </label>
                      <Button variant="light" type="button" onClick={() => update('image', '')}>
                        <Icon name="trash" /> Retirer
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <label className={`dropzone ${errors.image ? 'has-error' : ''}`}>
                  <Icon name="image" size={28} />
                  <span>Cliquez pour ajouter une photo</span>
                  <small>JPG, PNG ou WebP · {IMAGE_MAX_MB} Mo maximum</small>
                  <input
                    type="file"
                    accept={IMAGE_TYPES.join(',')}
                    hidden
                    onChange={onImageChange}
                  />
                </label>
              )}
              {errors.image && <span className="field__error">{errors.image}</span>}
            </div>

            {form.image && (
              <>
                <label className="field">
                  <span className="field__label">Description de la photo (texte alternatif) *</span>
                  <input
                    className="field__input"
                    value={form.imageAlt}
                    maxLength={150}
                    placeholder="Ex. : Les U15 célèbrent leur victoire sur la pelouse"
                    onChange={(e) => update('imageAlt', e.target.value)}
                    aria-invalid={!!errors.imageAlt}
                  />
                  <span className="field__hint">
                    Lue par les lecteurs d'écran pour les personnes malvoyantes.
                  </span>
                  {errors.imageAlt && <span className="field__error">{errors.imageAlt}</span>}
                </label>
                <label className="field">
                  <span className="field__label">Crédit ou légende (facultatif)</span>
                  <input
                    className="field__input"
                    value={form.imageCredit}
                    maxLength={100}
                    placeholder="Ex. : Photo : Les Aiglonnes"
                    onChange={(e) => update('imageCredit', e.target.value)}
                  />
                </label>
              </>
            )}

            <label className="field">
              <span className="field__label">Résumé *</span>
              <textarea
                className="field__input"
                rows={3}
                maxLength={SUMMARY_MAX}
                value={form.summary}
                placeholder="Deux phrases qui donnent envie de lire l'article."
                onChange={(e) => update('summary', e.target.value)}
                aria-invalid={!!errors.summary}
              />
              <span className="field__hint">
                {form.summary.length} / {SUMMARY_MAX}
              </span>
              {errors.summary && <span className="field__error">{errors.summary}</span>}
            </label>

            <label className="field">
              <span className="field__label">Contenu *</span>
              <textarea
                className="field__input"
                rows={12}
                value={form.content}
                placeholder="Rédigez votre article. Laissez une ligne vide entre deux paragraphes."
                onChange={(e) => update('content', e.target.value)}
                aria-invalid={!!errors.content}
              />
              {errors.content && <span className="field__error">{errors.content}</span>}
            </label>
          </fieldset>
        </Card>

        <aside className="editor-side">
          <Card>
            <h2 className="side-title">Publication</h2>
            <dl className="meta-list">
              <div>
                <dt>Statut</dt>
                <dd>
                  <StatusBadge status={form.status} />
                </dd>
              </div>
              <div>
                <dt>Dernière modification</dt>
                <dd>{form.updatedAt ? formatDate(form.updatedAt) : 'Jamais enregistré'}</dd>
              </div>
            </dl>
            <div className="side-actions">
              {!locked && (
                <Button onClick={askSend}>
                  <Icon name="send" /> Envoyer en validation
                </Button>
              )}
              <Button variant="light" onClick={preview}>
                <Icon name="eye" /> Prévisualiser
              </Button>
              {!locked && (
                <Button variant="light" onClick={saveDraft}>
                  <Icon name="save" /> Enregistrer le brouillon
                </Button>
              )}
            </div>
          </Card>
          <Card className="tips">
            <h2 className="side-title">Conseils</h2>
            <ul>
              <li>Un titre court et précis.</li>
              <li>Une photo en action, sans logo d'un autre club.</li>
              <li>Un ton positif et collectif.</li>
            </ul>
          </Card>
        </aside>
      </div>

      <Modal
        open={modal === 'send'}
        title="Envoyer en validation ?"
        onClose={() => setModal(null)}
        actions={
          <>
            <Button variant="light" onClick={() => setModal(null)}>
              Annuler
            </Button>
            <Button onClick={confirmSend}>
              <Icon name="send" /> Envoyer
            </Button>
          </>
        }
      >
        <p>
          L'administratrice va relire « {form.title} ». Vous ne pourrez plus le modifier pendant la
          validation.
        </p>
      </Modal>

      <Modal
        open={modal === 'leave'}
        title="Quitter sans enregistrer ?"
        onClose={() => setModal(null)}
        actions={
          <>
            <Button variant="light" onClick={() => setModal(null)}>
              Rester
            </Button>
            <Button onClick={() => navigate('/redactrice/articles')}>Quitter</Button>
          </>
        }
      >
        <p>Vos dernières modifications seront perdues.</p>
      </Modal>

      {toast}
    </div>
  )
}
