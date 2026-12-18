import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Alert, { type AlertVariant } from './Alert'

export type ShowToast = (message: string, variant?: AlertVariant) => void

/*
  Toast : petit message temporaire en bas de l'écran.
  const [toast, showToast] = useToast();
  showToast("Brouillon enregistré");          // vert par défaut
  showToast("Champs manquants", "error");
  ... puis afficher {toast} dans le JSX.
*/
export function useToast(duration = 4000): [ReactNode, ShowToast] {
  const [current, setCurrent] = useState<{
    message: string
    variant: AlertVariant
    key: number
  } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const showToast = useCallback<ShowToast>(
    (message, variant = 'success') => {
      clearTimeout(timer.current)
      setCurrent({ message, variant, key: Date.now() })
      timer.current = setTimeout(() => setCurrent(null), duration)
    },
    [duration],
  )

  useEffect(() => () => clearTimeout(timer.current), [])

  const toast = current ? (
    <div className="toast-zone">
      <Alert key={current.key} variant={current.variant} onClose={() => setCurrent(null)}>
        {current.message}
      </Alert>
    </div>
  ) : null

  return [toast, showToast]
}
