import { motion } from 'framer-motion'

export function ProgressBar({ value, label, color }: { value: number; label: string; color?: string }) {
  const bgColor = color || 'bg-navy/80'
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className={`h-2 overflow-hidden rounded-full ${bgColor}`}>
      <motion.div className="h-full origin-left rounded-full bg-gradient-to-r from-electric to-violet" initial={{ scaleX: 0 }} animate={{ scaleX: value / 100 }} transition={{ duration: 0.8, ease: 'easeOut' }} />
    </div>
  )
}

export function ProgressRing({ done, goal, color }: { done: number; goal: number; color?: string }) {
  const ratio = goal > 0 ? Math.min(done / goal, 1) : 0
  const accentColor = color || '#397BFF'
  return (
    <div className="relative size-28 shrink-0">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="42" fill="none" stroke="{accentColor}20" strokeWidth="10" />
        <motion.circle cx="50" cy="50" r="42" fill="none" stroke="{accentColor}" strokeWidth="10" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: ratio }} transition={{ duration: 0.9, ease: 'easeOut' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">{done}</span>
        <span className="text-xs text-muted opacity-70">of {goal}</span>
      </div>
    </div>
  )
}
