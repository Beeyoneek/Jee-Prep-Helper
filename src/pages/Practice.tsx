import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { OptionCard } from '../components/OptionCard'
import { MathText } from '../components/MathText'
import { EXAMS, SUBJECTS } from '../data/catalog'
import { useSelection } from '../hooks/useSelection'
import type { SubjectName } from '../types/questionBank'
import { QuestionBank } from './QuestionBank'

const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-electric to-violet px-6 text-sm font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40'
const ghost = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-soft/15 bg-deep/80 px-5 text-sm font-semibold transition active:scale-95'
const fade = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.2 } }

export function Practice({ step }: { step: string }) {
  const [{ exam, subject }, setSelection] = useSelection()
  const chosenExam = EXAMS.find((e) => e.id === exam)
  const chosenSubject = SUBJECTS.find((s) => s.id === subject)
  const showNext = step === 'next' && !!chosenExam && !!chosenSubject
  /** True when the user got to the next stage with Continue, so Back can pop history. */
  const cameFromSelection = useRef(false)

  // A direct visit to #/practice/next without a complete choice falls back to selection.
  useEffect(() => {
    if (step && !showNext) window.location.replace('#/practice')
  }, [step, showNext])

  const goNext = () => {
    cameFromSelection.current = true
    window.location.hash = '/practice/next'
  }
  const goBack = () => {
    if (cameFromSelection.current) window.history.back()
    else window.location.replace('#/practice')
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {showNext ? (
        <motion.div key="next" {...fade}>
          <QuestionBank
            initialExam={chosenExam.id}
            initialSubject={chosenSubject.name as SubjectName}
            onBack={goBack}
          />
        </motion.div>
      ) : (
        <motion.div key="select" {...fade} className="space-y-6">
          <header>
            <h1 className="text-2xl font-bold">Set up your practice</h1>
            <p className="mt-1 text-sm text-muted">Choose an exam, then a subject. You can change either at any time.</p>
          </header>

          <fieldset>
            <legend className="mb-3 text-lg font-semibold">1. Exam</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {EXAMS.map((o) => <OptionCard key={o.id} group="exam" option={o} selected={o.id === exam} onSelect={(id) => setSelection((s) => ({ ...s, exam: id }))} />)}
            </div>
          </fieldset>

          <AnimatePresence initial={false}>
            {chosenExam && (
              <motion.fieldset {...fade}>
                <legend className="mb-3 text-lg font-semibold">2. Subject</legend>
                <div className="grid gap-4 md:grid-cols-3">
                  {SUBJECTS.map((o) => <OptionCard key={o.id} group="subject" option={o} selected={o.id === subject} onSelect={(id) => setSelection((s) => ({ ...s, subject: id }))} />)}
                </div>
              </motion.fieldset>
            )}
          </AnimatePresence>

          <GlassCard className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="w-full text-sm text-muted sm:w-auto">
              {chosenExam ? `${chosenExam.name} · ${chosenSubject?.name ?? 'choose a subject'}` : 'Choose an exam to begin'}
            </p>
            <div className="flex w-full justify-between gap-3 sm:w-auto">
              <a href="#/home" className={ghost}><ArrowLeft className="size-4" aria-hidden /> Back</a>
              <button type="button" onClick={goNext} disabled={!chosenExam || !chosenSubject} className={primary}>
                Continue <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
