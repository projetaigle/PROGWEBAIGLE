import { NavLink } from 'react-router'
import Icon from '../../../components/common/Icon'

// Navigation de l'espace joueuse : fixée en bas de l'écran sur téléphone
export default function PlayerBottomNav() {
  return (
    <nav className="player-nav" aria-label="Espace joueuse">
      <NavLink to="/joueuse" end>
        <Icon name="home" size={20} /> Accueil
      </NavLink>
      <NavLink to="/joueuse/convocations">
        <Icon name="calendar" size={20} /> Convocations
      </NavLink>
      <NavLink to="/profil">
        <Icon name="user" size={20} /> Profil
      </NavLink>
    </nav>
  )
}
