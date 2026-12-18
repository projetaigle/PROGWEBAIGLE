// Types liés aux convocations (espace joueuse)

export type ConvocationType = 'Match' | 'Entraînement'

export type ConvocationResponse = 'Sans réponse' | 'Présente' | 'Absente' | 'À confirmer'

export interface Convocation {
  id: number
  type: ConvocationType
  title: string
  team: string
  date: string // "AAAA-MM-JJ"
  time: string // "HH:MM"
  meetTime: string // heure de rendez-vous "HH:MM"
  place: string
  address: string
  deadline: string // date limite de réponse "AAAA-MM-JJ"
  deadlineTime: string // heure limite de réponse "HH:MM"
  competition?: string // "Championnat", "Coupe"… (matchs uniquement)
  modified?: boolean // l'éducatrice a modifié la convocation après l'envoi
  coach: string
  notes: string
  response: ConvocationResponse
  comment: string
  respondedAt?: string // horodatage de la réponse (date ISO), absent si "Sans réponse"
}
