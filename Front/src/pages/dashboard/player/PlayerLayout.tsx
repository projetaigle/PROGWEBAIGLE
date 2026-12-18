import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import Logo from '../../../components/common/Logo'
import Icon, { type IconName } from '../../../components/common/Icon'
import { currentPlayer } from '../../../data/playerData'
import { getMyConvocations, isDeadlinePassed } from '../../../services/playerService'
import '../../../styles/espaces.css'

// Cadre de l'espace joueuse (maquette Figma) : menu latéral bleu marine + en-tête blanc.
// Mêmes classes CSS que EditorLayout.
// ⚠️ À rapprocher du DashboardLayout de Kaoutar quand il sera prêt.

function pageTitle(pathname: string): string {
  if (pathname === '/joueuse') return 'Accueil'
  if (pathname === '/joueuse/profil') return 'Mon profil'
  if (pathname.startsWith('/joueuse/convocations/')) return 'Convocation'
  return 'Mes convocations'
}

// "Inès Roux" -> "IR"
function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export default function PlayerLayout() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  // Convocations qui attendent encore une réponse (pastille sur la cloche)
  const pending = getMyConvocations().filter(
    (c) => c.response === 'Sans réponse' && !isDeadlinePassed(c),
  ).length

  const links: { to: string; label: string; icon: IconName; active: boolean }[] = [
    { to: '/joueuse', label: 'Accueil', icon: 'dashboard', active: pathname === '/joueuse' },
    {
      to: '/joueuse/convocations',
      label: 'Mes convocations',
      icon: 'calendar',
      active: pathname.startsWith('/joueuse/convocations'),
    },
    {
      to: '/joueuse/profil',
      label: 'Mon profil',
      icon: 'users',
      active: pathname === '/joueuse/profil',
    },
  ]

  const initialsText = initials(currentPlayer.name)

  return (
    <div className={`app-shell ${menuOpen ? 'menu-open' : ''}`}>
      <aside className="sidebar" id="player-menu">
        <div className="sidebar__brand">
          <Logo light />
        </div>

        <nav className="sidebar__nav" aria-label="Espace joueuse">
          <span className="sidebar__section">Espace joueuse</span>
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
            </Link>
          ))}
        </nav>

        <div className="sidebar__user">
          <span className="avatar avatar--light">{initialsText}</span>
          <span className="sidebar__user-name">
            <strong>{currentPlayer.name}</strong>
            <small>Joueuse</small>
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

      {menuOpen && <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />}

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="topbar__menu"
            aria-label="Ouvrir le menu"
            aria-expanded={menuOpen}
            aria-controls="player-menu"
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
              Connectée en tant que <strong>joueuse</strong>
            </span>
            <Link
              to="/joueuse/convocations"
              className="topbar__bell"
              aria-label={
                pending > 0 ? `${pending} convocation(s) sans réponse` : 'Aucune réponse attendue'
              }
              title={
                pending > 0 ? `${pending} convocation(s) sans réponse` : 'Aucune réponse attendue'
              }
            >
              <Icon name="bell" size={20} />
              {pending > 0 && <span className="topbar__dot" />}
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
