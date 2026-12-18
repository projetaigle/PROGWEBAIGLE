import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import Button from '../../../components/common/Button'
import Modal from '../../../components/common/Modal'
import StatusBadge from '../../../components/common/StatusBadge'
import Icon from '../../../components/common/Icon'
import { useToast } from '../../../components/common/useToast'
import { getMyArticles, deleteArticle } from '../../../services/articleService'
import { formatDate } from '../../../utils/dates'
import type { SavedArticle, ArticleStatus } from '../../../types/article'
import '../../../styles/espaces.css'

const filters: { value: ArticleStatus | 'Tous'; label: string }[] = [
  { value: 'Tous', label: 'Tous' },
  { value: 'Brouillon', label: 'Brouillons' },
  { value: 'En validation', label: 'En validation' },
  { value: 'À corriger', label: 'À corriger' },
  { value: 'Publié', label: 'Publiés' },
  { value: 'Archivé', label: 'Archivés' },
]

// A23 — Liste des articles de la rédactrice
export default function MyArticles() {
  const [articles, setArticles] = useState(getMyArticles)
  // Le filtre est lu dans l'adresse (ex. ?statut=En validation) : le menu latéral
  // et la cloche peuvent ainsi ouvrir directement la liste filtrée.
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('statut')
  const filter = filters.some((f) => f.value === statusParam)
    ? (statusParam as ArticleStatus)
    : 'Tous'
  const setFilter = (value: ArticleStatus | 'Tous') =>
    setSearchParams(value === 'Tous' ? {} : { statut: value }, { replace: true })
  const [search, setSearch] = useState('')
  const [toDelete, setToDelete] = useState<SavedArticle | null>(null)
  const [toast, showToast] = useToast()
  const location = useLocation()
  const navigate = useNavigate()

  // Message envoyé par une autre page (ex. après « Envoyer en validation »)
  useEffect(() => {
    const state = location.state as { toast?: string } | null
    if (state?.toast) {
      showToast(state.toast)
      navigate(location.pathname + location.search, { replace: true, state: null })
    }
  }, [location, navigate, showToast])

  const visible = articles.filter(
    (a) =>
      (filter === 'Tous' || a.status === filter) &&
      a.title.toLowerCase().includes(search.trim().toLowerCase()),
  )

  function confirmDelete() {
    if (!toDelete) return
    deleteArticle(toDelete.id)
    setArticles(getMyArticles())
    setToDelete(null)
    showToast('Brouillon supprimé')
  }

  return (
    <div className="dash-page">
      <header className="dash-head">
        <div>
          <span className="eyebrow">Espace rédactrice</span>
          <h1>Mes articles</h1>
        </div>
        <Button to="/redactrice/articles/nouveau">
          <Icon name="plus" /> Rédiger un article
        </Button>
      </header>

      <div className="toolbar">
        <div className="tabs" role="group" aria-label="Filtrer par statut">
          {filters.map((f) => {
            const n =
              f.value === 'Tous'
                ? articles.length
                : articles.filter((a) => a.status === f.value).length
            return (
              <button
                key={f.value}
                className={`tab ${filter === f.value ? 'is-active' : ''}`}
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
              >
                {f.label} <span>{n}</span>
              </button>
            )
          })}
        </div>
        <label className="search">
          <Icon name="search" size={16} />
          <input
            type="search"
            placeholder="Rechercher un article"
            aria-label="Rechercher un article par titre"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Titre</th>
              <th>Catégorie</th>
              <th>Statut</th>
              <th>Modifié le</th>
              <th className="align-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((a) => {
              const editable = a.status === 'Brouillon' || a.status === 'À corriger'
              return (
                <tr key={a.id}>
                  <td>
                    <Link to={`/redactrice/articles/${a.id}/modifier`} className="table-title">
                      {a.title || 'Sans titre'}
                    </Link>
                  </td>
                  <td>{a.category}</td>
                  <td>
                    <StatusBadge status={a.status} />
                  </td>
                  <td>{formatDate(a.updatedAt)}</td>
                  <td>
                    <div className="row-actions">
                      <Link
                        to={`/redactrice/articles/${a.id}/apercu`}
                        title="Aperçu"
                        aria-label={`Aperçu de ${a.title}`}
                      >
                        <Icon name="eye" />
                      </Link>
                      <Link
                        to={`/redactrice/articles/${a.id}/modifier`}
                        title={editable ? 'Modifier' : 'Consulter'}
                        aria-label={`${editable ? 'Modifier' : 'Consulter'} ${a.title}`}
                      >
                        <Icon name="edit" />
                      </Link>
                      {a.status === 'Brouillon' && (
                        <button
                          onClick={() => setToDelete(a)}
                          title="Supprimer"
                          aria-label={`Supprimer ${a.title}`}
                        >
                          <Icon name="trash" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {visible.length === 0 && (
          <p className="empty">Aucun article ne correspond à votre recherche.</p>
        )}
      </div>

      <Modal
        open={toDelete !== null}
        title="Supprimer ce brouillon ?"
        onClose={() => setToDelete(null)}
        actions={
          <>
            <Button variant="light" onClick={() => setToDelete(null)}>
              Annuler
            </Button>
            <Button onClick={confirmDelete}>
              <Icon name="trash" /> Supprimer
            </Button>
          </>
        }
      >
        <p>« {toDelete?.title || 'Sans titre'} » sera définitivement supprimé.</p>
      </Modal>

      {toast}
    </div>
  )
}
