import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import Logo from '../../../components/common/Logo'
import Icon, { type IconName } from '../../../components/common/Icon'
import { getMyArticles } from '../../../services/articleService'
import { currentEditor } from '../../../data/editorData'
import '../../../styles/espaces.css'

// Cadre de l'espace rédactrice : menu latéral bleu marine + en-tête blanc.
// Les pages (EditorHome, MyArticles…) s'affichent à la place de <Outlet />.
// ⚠️ À rapprocher du DashboardLayout de Kaoutar quand il sera prêt.

const VALIDATION_LINK = '/redactrice/articles?statut=En%20validation'

// Titre affiché dans l'en-tête selon la page ouverte
function pageTitle(pathname: string): string {
  if (pathname === '/redactrice') return 'Tableau de bord'
  if (pathname.endsWith('/nouveau')) return 'Nouvel article'
  if (pathname.endsWith('/modifier')) return "Modifier l'article"
  if (pathname.endsWith('/apercu')) return "Aperçu de l'article"
  return 'Mes articles'
}

// Initiales pour l'avatar : "Camille Roux" -> "CR"
function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export default function EditorLayout() {
  const { pathname, search } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  // Recalculé à chaque changement de page : les compteurs restent à jour
  const articles = getMyArticles()
  const inValidation = articles.filter((a) => a.status === 'En validation').length
  const toFix = articles.filter((a) => a.status === 'À corriger').length

  const onArticles = pathname.startsWith('/redactrice/articles')
  const onValidation = onArticles && new URLSearchParams(search).get('statut') === 'En validation'

  const links: { to: string; label: string; icon: IconName; active: boolean; count?: number }[] = [
    {
      to: '/redactrice',
      label: 'Tableau de bord',
      icon: 'dashboard',
      active: pathname === '/redactrice',
    },
    {
      to: '/redactrice/articles',
      label: 'Mes articles',
      icon: 'file',
      active: onArticles && !onValidation,
    },
    {
      to: VALIDATION_LINK,
      label: 'Suivi des validations',
      icon: 'check',
      active: onValidation,
      count: inValidation,
    },
  ]

  const initialsText = initials(currentEditor.name)

  return (
    <div className={`app-shell ${menuOpen ? 'menu-open' : ''}`}>
      <aside className="sidebar" id="editor-menu">
        <div className="sidebar__brand">
          <Logo light />
        </div>

        <nav className="sidebar__nav" aria-label="Espace rédactrice">
          <span className="sidebar__section">Espace rédactrice</span>
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              className={`sidebar__link ${l.active ? 'is-active' : ''}`}
              aria-current={l.active ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <Icon name={l.icon} size={20} />
              <span>{l.label}</span>
              {!!l.count && <span className="sidebar__count">{l.count}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar__user">
          <span className="avatar avatar--light">{initialsText}</span>
          <span className="sidebar__user-name">
            <strong>{currentEditor.name}</strong>
            <small>Rédactrice</small>
          </span>
          <Link
            to="/"
            className="sidebar__exit"
            aria-label="Retour au site public"
            title="Retour au site public"
          >
            <Icon name="logout" size={20} />
          </Link>
        </div>
      </aside>

      {/* Fond sombre derrière le menu ouvert sur téléphone */}
      {menuOpen && <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />}

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="topbar__menu"
            aria-label="Ouvrir le menu"
            aria-expanded={menuOpen}
            aria-controls="editor-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Icon name="menu" size={22} />
          </button>
          <div className="topbar__title">
            <strong>{pageTitle(pathname)}</strong>
            <small>Les Aiglonnes</small>
          </div>
          <div className="topbar__right">
            <span className="topbar__role">
              Connectée en tant que <strong>rédactrice</strong>
            </span>
            {/* La cloche signale les articles renvoyés en correction */}
            <Link
              to="/redactrice/articles?statut=%C3%80%20corriger"
              className="topbar__bell"
              aria-label={
                toFix > 0 ? `${toFix} article(s) à corriger` : 'Aucune correction demandée'
              }
              title={toFix > 0 ? `${toFix} article(s) à corriger` : 'Aucune correction demandée'}
            >
              <Icon name="bell" size={20} />
              {toFix > 0 && <span className="topbar__dot" />}
            </Link>
            <span className="avatar" aria-hidden="true">
              {initialsText}
            </span>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
