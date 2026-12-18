// Données fictives de l'espace rédactrice (Nour), en attendant l'API.
// Dates calculées à partir d'aujourd'hui pour que la démo reste valable.
import { addDays } from '../utils/dates'
import type { SavedArticle } from '../types/article'

export const currentEditor = { firstName: 'Camille', name: 'Camille Roux' }

export const editorArticles: SavedArticle[] = [
  {
    id: 101,
    title: 'Victoire 3-1 face à Villeurbanne',
    category: 'Match',
    summary:
      'Les Seniors A enchaînent une quatrième victoire consécutive grâce à une seconde période maîtrisée.',
    content:
      "Menées à la pause, les Aiglonnes ont su réagir dès le retour des vestiaires.\n\nUn doublé d'Inès et une frappe lointaine de Léa ont permis de renverser le match devant un public venu nombreux.",
    image: '/images/news-match.jpg',
    imageAlt: 'Les joueuses des Seniors A célèbrent un but sur la pelouse du stade des Ormes',
    imageCredit: 'Photo : Les Aiglonnes',
    status: 'Publié',
    feedback: '',
    author: 'Camille Roux',
    updatedAt: `${addDays(-6)}T18:30:00`,
  },
  {
    id: 102,
    title: 'Stage des vacances : 40 joueuses réunies',
    category: 'Entraînement',
    summary:
      'Trois jours de technique, de jeu collectif et de bonne humeur pour nos catégories U11 à U15.',
    content:
      'Pendant trois jours, 40 joueuses ont participé au stage organisé au stade des Ormes.\n\nAu programme : ateliers techniques, matchs à thème et une séance spéciale gardiennes.',
    image: '/images/news-training.jpg',
    imageAlt: 'Groupe de jeunes joueuses réalisant un exercice de passes avec des plots',
    imageCredit: 'Photo : Les Aiglonnes',
    status: 'En validation',
    feedback: '',
    author: 'Camille Roux',
    updatedAt: `${addDays(-2)}T10:15:00`,
  },
  {
    id: 103,
    title: 'Portrait : Inès, capitaine des U15',
    category: 'Club',
    summary: 'À 15 ans, Inès porte le brassard et inspire les plus jeunes du club.',
    content:
      "Arrivée au club à 8 ans, Inès n'a jamais quitté les Aiglonnes.\n\nElle nous parle de son rôle de capitaine et de ses objectifs pour la saison.",
    image: '',
    imageAlt: '',
    imageCredit: '',
    status: 'À corriger',
    feedback: "Merci d'ajouter une photo et de raccourcir un peu le résumé avant publication.",
    author: 'Camille Roux',
    updatedAt: `${addDays(-3)}T16:40:00`,
  },
  {
    id: 104,
    title: "Retour sur l'assemblée générale",
    category: 'Club',
    summary: '',
    content: 'Notes à compléter…',
    image: '',
    imageAlt: '',
    imageCredit: '',
    status: 'Brouillon',
    feedback: '',
    author: 'Camille Roux',
    updatedAt: `${addDays(-1)}T09:05:00`,
  },
]
