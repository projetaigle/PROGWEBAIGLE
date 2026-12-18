// Types liés aux articles (espace rédactrice)

export type ArticleCategory = 'Match' | 'Entraînement' | 'Club'

// Cycle : Brouillon → En validation → Publié → Archivé
// (l'administratrice peut aussi renvoyer « À corriger » ; seule elle publie et archive)
export type ArticleStatus = 'Brouillon' | 'En validation' | 'À corriger' | 'Publié' | 'Archivé'

export interface Article {
  id?: number // absent tant que l'article n'a jamais été enregistré
  title: string
  category: ArticleCategory
  summary: string
  content: string
  image: string // URL ou image encodée (data URL)
  imageAlt: string // texte alternatif : décrit la photo pour les lecteurs d'écran
  imageCredit: string // crédit ou légende affiché sous la photo (facultatif)
  status: ArticleStatus
  feedback: string // commentaire de l'administratrice si « À corriger »
  author?: string
  updatedAt?: string // date ISO
}

// Article déjà enregistré : il a forcément un id, un auteur et une date
export type SavedArticle = Article & { id: number; author: string; updatedAt: string }
