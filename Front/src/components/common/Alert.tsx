import type { ReactNode } from 'react'
import Icon, { type IconName } from './Icon'
import '../../styles/feedback.css'

export type AlertVariant = 'success' | 'error' | 'warning' | 'info'

const icons: Record<AlertVariant, IconName> = {
  success: 'check',
  error: 'warning',
  warning: 'warning',
  info: 'info',
}

interface AlertProps {
  variant?: AlertVariant
  title?: string
  children: ReactNode
  onClose?: () => void
}

/*
  Message d'information affiché dans la page.
  variant : "success" (vert) | "error" (corail) | "warning" (orange) | "info" (bleu)
*/
export default function Alert({ variant = 'info', title, children, onClose }: AlertProps) {
  return (
    <div className={`alert alert--${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <Icon name={icons[variant]} size={20} />
      <div className="alert__text">
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
      {onClose && (
        <button className="alert__close" onClick={onClose} aria-label="Fermer le message">
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  )
}
