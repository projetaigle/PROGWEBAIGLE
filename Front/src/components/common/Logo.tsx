import { Link } from 'react-router'

// light = version inversée (texte blanc sur fond bleu marine)
export default function Logo({ light = false }) {
  return (
    <Link
      to="/"
      className={`logo ${light ? 'logo--light' : ''}`}
      aria-label="Les Aiglonnes — accueil"
    >
      <span className="logo__crest">A</span>
      <span className="logo__text">
        <strong>Les Aiglonnes</strong>
        <small>Football féminin</small>
      </span>
    </Link>
  )
}
