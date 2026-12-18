type BadgeColor = 'green' | 'coral' | 'orange' | 'grey' | 'blue'

// Associe chaque statut à sa couleur fonctionnelle de la charte
const colors: Record<string, BadgeColor> = {
  Présente: 'green',
  Publié: 'green',
  Absente: 'coral',
  'À corriger': 'coral',
  Match: 'coral',
  'À confirmer': 'orange',
  'En validation': 'orange',
  'Sans réponse': 'grey',
  Brouillon: 'grey',
  Entraînement: 'blue',
  Club: 'blue',
}

export default function StatusBadge({ status }: { status: string }) {
  const color = colors[status] ?? 'grey'
  return <span className={`badge badge--${color}`}>{status}</span>
}
