// Service fictif des articles de la rédactrice (stockés dans le navigateur).
// Il sera remplacé par de vrais appels à l'API (services/api.ts).
import { editorArticles, currentEditor } from '../data/editorData'
import type { Article, SavedArticle } from '../types/article'

const KEY = 'aiglonnes_editor_articles'

function load(): SavedArticle[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as SavedArticle[]) : editorArticles
  } catch {
    return editorArticles
  }
}

function persist(list: SavedArticle[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    throw new Error("Enregistrement impossible : l'image est probablement trop lourde.")
  }
}

// Articles triés du plus récent au plus ancien
export function getMyArticles(): SavedArticle[] {
  return [...load()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export function getArticle(id: number | string | undefined): SavedArticle | null {
  return load().find((a) => a.id === Number(id)) ?? null
}

// Crée l'article s'il n'a pas d'id, sinon le met à jour. Renvoie l'article enregistré.
export function saveArticle(article: Article): SavedArticle {
  const list = load()
  const updatedAt = new Date().toISOString()
  const author = article.author ?? currentEditor.name

  if (article.id) {
    const saved: SavedArticle = { ...article, id: article.id, author, updatedAt }
    persist(list.map((a) => (a.id === saved.id ? saved : a)))
    return saved
  }

  const created: SavedArticle = { ...article, id: Date.now(), author, updatedAt }
  persist([created, ...list])
  return created
}

export function deleteArticle(id: number): void {
  persist(load().filter((a) => a.id !== id))
}
