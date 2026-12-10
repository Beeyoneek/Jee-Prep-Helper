import { ButtonLink } from '../components/ButtonLink'
import { GlassCard } from '../components/GlassCard'
import type { NavItem } from '../nav'

export function ComingSoon({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <GlassCard className="mx-auto mt-8 max-w-lg text-center">
      <Icon className="mx-auto size-10 text-electric" aria-hidden />
      <h1 className="mt-3 text-2xl font-bold">{item.label}</h1>
      <p className="mt-1 text-sm text-muted">Not built yet. Planned for Step {item.step}.</p>
      <ul className="my-5 space-y-2 text-sm">
        {item.planned.map((p) => <li key={p} className="rounded-xl bg-navy/60 px-3 py-2">{p}</li>)}
      </ul>
      <ButtonLink href="#/home">Back to Home</ButtonLink>
    </GlassCard>
  )
}
