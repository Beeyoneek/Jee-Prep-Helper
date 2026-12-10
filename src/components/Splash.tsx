import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { LogoMark, Wordmark } from './Logo'

export function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 1800)
    return () => window.clearTimeout(t)
  }, [onDone])

  return (
    <motion.button
      type="button"
      onClick={onDone}
      aria-label="Skip intro"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-navy/95"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }}>
        <LogoMark size={112} />
      </motion.div>
      <motion.div className="text-center" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
        <Wordmark />
      </motion.div>
      <div className="h-1 w-40 overflow-hidden rounded-full bg-deep">
        <motion.div className="h-full origin-left bg-gradient-to-r from-electric to-violet" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.6, ease: 'easeInOut' }} />
      </div>
    </motion.button>
  )
}
