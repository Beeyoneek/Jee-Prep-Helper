import type { ReactNode } from 'react'

interface Props { href: string; children: ReactNode; variant?: 'primary' | 'ghost' }

export function ButtonLink({ href, children, variant = 'primary' }: Props) {
  const look = variant === 'primary' ? 'bg-gradient-to-r from-electric to-violet shadow-lg shadow-electric/20' : 'border border-soft/15 bg-deep/80'
  return (
    <a href={href} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-semibold transition hover:brightness-110 active:scale-95 ${look}`}>
      {children}
    </a>
  )
}
