import { Link } from 'react-router'
import Button from '../../../components/common/Button'
import Card from '../../../components/common/Card'
import Alert from '../../../components/common/Alert'
import StatusBadge from '../../../components/common/StatusBadge'
import Icon, { type IconName } from '../../../components/common/Icon'
import { getMyArticles } from '../../../services/articleService'
import { currentEditor } from '../../../data/editorData'
import { addDays, formatDate, formatLongDate, formatRelative, todayISO } from '../../../utils/dates'
import type { ArticleStatus, SavedArticle } from '../../../types/article'
import '../../../styles/espaces.css'

// Phrase et couleur de la pastille pour chaque événement du fil d'activité
const ACTIVITY: Record<ArticleStatus, { text: (title: string) => string; color: string }> = {
  Publié: { text: (t) => `« ${t} » a été publié`, color: 'green' },
  'En validation': { text: (t) => `« ${t} » attend la validation`, color: 'gold' },
  'À corriger': { text: (t) => `« ${t} » vous a été renvoyé en correction`, color: 'coral' },
  Brouillon: { text: (t) => `Brouillon « ${t} » modifié`, color: 'blue' },
  Archivé: { text: (t) => `« ${t} » a été archivé`, color: 'grey' },
}

// A22 — Tableau de bord de la rédactrice
export default function EditorHome() {
  const articles = getMyArticles() // déjà triés du plus récent au plus ancien
  const count = (status: ArticleStatus) => articles.filter((a) => a.status === status).length
  const toFix = count('À corriger')

  const weekAgo = addDays(-7)
  const thisMonth = todayISO().slice(0, 7) // "AAAA-MM"
  const recentDrafts = articles.filter(
    (a) => a.status === 'Brouillon' && a.updatedAt >= weekAgo,
  ).length
  const publishedThisMonth = articles.filter(
    (a) => a.status === 'Publié' && a.updatedAt.startsWith(thisMonth),
  ).length

  const stats: { label: string; value: number; hint: string; icon: IconName }[] = [
    {
      label: 'Brouillons',
      value: count('Brouillon'),
      hint: `${recentDrafts} modifié(s) cette semaine`,
      icon: 'file',
    },
    {
      label: 'En validation',
      value: count('En validation'),
      hint: "Chez l'administratrice",
      icon: 'clock',
    },
    {
      label: 'Articles publiés',
      value: count('Publié'),
      hint: `+${publishedThisMonth} ce mois-ci`,
      icon: 'check',
    },
    {
      label: 'À corriger',
      value: toFix,
      hint: toFix > 0 ? 'Commentaires à lire' : 'Rien à reprendre',
      icon: 'edit',
    },
  ]

  return (
    <div className="dash-page">
      <header className="dash-head">
        <div>
          <span className="eyebrow">{formatLongDate(todayISO())}</span>
          <h1>Bonjour, {currentEditor.firstName}.</h1>
          <p>Vos histoires font vivre le club. Où en sont vos publications ?</p>
        </div>
        <Button to="/redactrice/articles/nouveau" className="btn--lg">
          <Icon name="plus" /> Créer un article
        </Button>
      </header>

      {toFix > 0 && (
        <Alert variant="warning" title="Des corrections vous attendent">
          {toFix === 1
            ? "1 article a été renvoyé en correction par l'administratrice."
            : `${toFix} articles ont été renvoyés en correction par l'administratrice.`}{' '}
          <Link to="/redactrice/articles?statut=%C3%80%20corriger">Voir</Link>
        </Alert>
      )}

      <section className="stat-grid" aria-label="Mes chiffres">
        {stats.map((s) => (
          <Card key={s.label} className="kpi">
            <span className="kpi__icon">
              <Icon name={s.icon} size={20} />
            </span>
            <div>
              <span className="kpi__label">{s.label}</span>
              <strong className="kpi__value">{s.value}</strong>
              <small className="kpi__hint">{s.hint}</small>
            </div>
          </Card>
        ))}
      </section>

      <div className="home-grid">
        <Card className="panel panel--flush">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Éditorial</span>
              <h2>Articles récents</h2>
            </div>
            <Button variant="link" to="/redactrice/articles">
              Tout voir <Icon name="arrow" />
            </Button>
          </div>

          {articles.length === 0 ? (
            <p className="empty">Vous n'avez encore écrit aucun article.</p>
          ) : (
            <ul className="article-rows">
              {articles.slice(0, 4).map((a) => (
                <ArticleRow key={a.id} article={a} />
              ))}
            </ul>
          )}
        </Card>

        <Card className="panel panel--flush">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Suivi</span>
              <h2>Activité récente</h2>
            </div>
          </div>
          <ul className="activity">
            {articles.slice(0, 4).map((a) => (
              <li key={a.id}>
                <span
                  className={`activity__dot activity__dot--${ACTIVITY[a.status].color}`}
                  aria-hidden="true"
                />
                <div>
                  <p>{ACTIVITY[a.status].text(a.title || 'Sans titre')}</p>
                  <small>{formatRelative(a.updatedAt)}</small>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}

// Une ligne de la liste « Articles récents » : miniature, titre, auteur, date, statut
function ArticleRow({ article }: { article: SavedArticle }) {
  return (
    <li>
      <Link to={`/redactrice/articles/${article.id}/modifier`} className="article-row">
        <span className="article-row__thumb">
          {article.image ? <img src={article.image} alt="" /> : <Icon name="image" size={18} />}
        </span>
        <span className="article-row__text">
          <strong>{article.title || 'Sans titre'}</strong>
          <small>
            {article.author} · {formatDate(article.updatedAt)}
          </small>
        </span>
        <StatusBadge status={article.status} />
        <Icon name="chevron" size={18} />
      </Link>
    </li>
  )
}
