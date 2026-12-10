import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import type { Option } from '../data/catalog'

interface Props<Id extends string> {
  group: string
  option: Option<Id>
  selected: boolean
  onSelect: (id: Id) => void
}

/** A glass card backed by a native radio input, so keyboard and screen readers work. */
export function OptionCard<Id extends string>({ group, option, selected, onSelect }: Props<Id>) {
  const { id, name, blurb, icon: Icon, accent } = option
  return (
    <motion.label whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="relative block cursor-pointer">
      <input type="radio" name={group} value={id} checked={selected} onChange={() => onSelect(id)} className="peer sr-only" />
      <span
        className="glass block h-full p-5 pr-12 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-electric"
        style={selected ? { borderColor: accent, boxShadow: `0 0 0 1px ${accent}, 0 12px 32px ${accent}33`, background: `linear-gradient(145deg, ${accent}33, rgb(16 27 53 / 0.86))` } : undefined}
      >
        <span className="mb-3 flex size-11 items-center justify-center rounded-2xl" style={{ background: `${accent}26`, color: accent }}>
          <Icon className="size-6" aria-hidden />
        </span>
        <span className="block font-semibold">{name}</span>
        <span className="mt-1 block text-sm text-muted">{blurb}</span>
      </span>
      <span aria-hidden className="absolute top-4 right-4 flex size-6 items-center justify-center rounded-full border border-soft/25" style={selected ? { background: accent, borderColor: accent } : undefined}>
        {selected && <Check className="size-4 text-navy" />}
      </span>
    </motion.label>
  )
}
