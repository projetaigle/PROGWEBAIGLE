// Service fictif de l'espace joueuse. Seules les réponses sont enregistrées
// dans le navigateur ; les convocations viennent des données fictives.
import { playerConvocations } from '../data/playerData'
import { todayISO } from '../utils/dates'
import type { Convocation, ConvocationResponse } from '../types/convocation'

const KEY = 'aiglonnes_player_responses'

interface StoredResponse {
  response: ConvocationResponse
  comment: string
  respondedAt: string
}

function loadResponses(): Record<number, StoredResponse> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<number, StoredResponse>
  } catch {
    return {}
  }
}

// Convocations triées par date (la plus proche d'abord)
export function getMyConvocations(): Convocation[] {
  const responses = loadResponses()
  return playerConvocations
    .map((c) => ({ ...c, ...responses[c.id] }))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
}

export function getConvocation(id: number | string | undefined): Convocation | null {
  return getMyConvocations().find((c) => c.id === Number(id)) ?? null
}

export function isUpcoming(convocation: Convocation): boolean {
  return convocation.date >= todayISO()
}

// Après la date limite, la joueuse ne peut plus répondre
export function isDeadlinePassed(convocation: Convocation): boolean {
  return todayISO() > convocation.deadline
}

// Statut affiché dans le tableau : une convocation passée est « Clôturée »,
// sinon on affiche la réponse de la joueuse.
export type ConvocationStatus = ConvocationResponse | 'Clôturée'

export function getStatus(convocation: Convocation): ConvocationStatus {
  return isUpcoming(convocation) ? convocation.response : 'Clôturée'
}

export function respondToConvocation(
  id: number,
  response: ConvocationResponse,
  comment = '',
): void {
  const responses = loadResponses()
  responses[id] = { response, comment, respondedAt: new Date().toISOString() }
  localStorage.setItem(KEY, JSON.stringify(responses))
}
