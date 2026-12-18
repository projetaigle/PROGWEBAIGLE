import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'

type Variant = 'primary' | 'dark' | 'light' | 'link'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  to?: string // si fourni, le bouton devient un lien de navigation
  children: ReactNode
}

// variant : "primary" (corail) | "dark" (bleu marine) | "light" (gris clair) | "link" (lien fléché)
export default function Button({
  variant = 'primary',
  to,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const classes = `btn btn--${variant} ${className}`
  if (to) {
    return (
      <Link
        to={to}
        className={classes}
        onClick={props.onClick as React.MouseEventHandler<HTMLAnchorElement> | undefined}
        aria-label={props['aria-label']}
      >
        {children}
      </Link>
    )
  }
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  )
}
