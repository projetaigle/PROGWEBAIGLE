import type { HTMLAttributes } from 'react'

// Carte sobre : fond blanc, bordure fine
export default function Card({
  children,
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`card ${className}`} {...props}>
      {children}
    </div>
  )
}
