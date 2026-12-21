import { Link, type LinkProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'

type Variant = 'donate' | 'primary' | 'secondary' | 'outline' | 'ghost' | 'light' | 'outlineLight'
const base =
  'inline-flex items-center justify-center gap-2 rounded-[var(--radius-pill)] font-semibold transition-colors duration-150 whitespace-nowrap'
const sizes = { md: 'h-11 px-5 text-[0.95rem]', lg: 'h-14 px-8 text-[1.0625rem]' }
const variants: Record<Variant, string> = {
  donate: 'bg-accent text-white hover:bg-flame-600 shadow-[var(--shadow-card)]',
  primary: 'bg-primary text-white hover:bg-forest-900',
  secondary: 'border-2 border-primary bg-surface text-primary hover:bg-forest-50',
  outline: 'border-2 border-fg/15 text-fg hover:border-primary hover:text-primary bg-surface',
  ghost: 'text-fg hover:text-primary',
  light: 'bg-surface text-fg hover:bg-cream',
  outlineLight: 'border-2 border-white/45 text-white hover:border-white hover:bg-white/10',
}

type Props = {
  to: LinkProps['to']
  hash?: string
  search?: Record<string, string>
  variant?: Variant
  size?: keyof typeof sizes
  className?: string
  children: ReactNode
}

export function ButtonLink({ to, hash, search, variant = 'primary', size = 'md', className = '', children }: Props) {
  return (
    <Link to={to} hash={hash} search={search as never} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  )
}

export function HeartIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.2 0 3.9 1.3 5.4 3.3 1.5-2 3.2-3.3 5.4-3.3 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z" />
    </svg>
  )
}

export function ArrowIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
