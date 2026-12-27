import { useMemo, useState } from 'react'
import { Bookmark, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { MathText } from '../components/MathText'
import { PYQ_QUESTIONS } from '../data/pyq'
import { usePersonalLibrary, useQuestionStates } from '../hooks/usePersonalLibrary'
import type { UnifiedQuestion } from '../types/questionBank'

type Filter = 'bookmarked' | 'to_revise' | 'needs_review' | 'mastered' | 'wrong'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'bookmarked', label: 'Bookmarked' },
  { id: 'to_revise', label: 'To Revise' },
  { id: 'needs_review', label: 'Needs Review' },
  { id: 'mastered', label: 'Mastered' },
  { id: 'wrong', label: 'Answered Wrong' },
]

function collectMatching(
  library: UnifiedQuestion[],
  states: Record<string, { bookmarked: boolean; revisionStatus: string; lastAttempt?: { isCorrect?: boolean } }>,
): UnifiedQuestion[] {
  const out: UnifiedQuestion[] = []
  for (const q of library) {
    const s = states[q.id]
    if (!s) continue
    if (s.bookmarked || s.revisionStatus === 'to_revise' || s.revisionStatus === 'needs_review' || s.revisionStatus === 'mastered' || s.lastAttempt?.isCorrect === false) {
      out.push(q)
    }
  }
  return out
}

export function Revision() {
  const { states, toggleBookmark, setRevisionStatus } = useQuestionStates()
  const { personalQuestions } = usePersonalLibrary()
  const [filter, setFilter] = useState<Filter>('bookmarked')
  const [index, setIndex] = useState(0)

  const all = useMemo(() => [...personalQuestions, ...PYQ_QUESTIONS], [personalQuestions])

  const questions = useMemo(() => {
    return all.filter((q) => {
      const s = states[q.id]
      if (!s) return false
      if (filter === 'bookmarked') return s.bookmarked
      if (filter === 'wrong') return s.lastAttempt?.isCorrect === false
      return s.revisionStatus === filter
    })
  }, [all, states, filter])

  const safeIndex = questions.length > 0 ? Math.min(index, questions.length - 1) : 0
  const current = questions.length > 0 ? questions[safeIndex] : null

  const goPrev = () => setIndex((i) => Math.max(0, i - 1))
  const goNext = () => setIndex((i) => Math.min(questions.length - 1, i + 1))

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <div className="flex items-center gap-3">
          <RotateCcw className="size-6 text-electric" aria-hidden />
          <div>
            <h1 className="text-2xl font-bold">Revision — Mistake Book</h1>
            <p className="text-sm text-muted">
              {all.length > 0
                ? `${collectMatching(all, states).length} questions marked across your library`
                : 'Your saved questions will appear here'}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map(({ id, label }) => {
            const count = all.filter((q) => {
              const s = states[q.id]
              if (!s) return false
              if (id === 'bookmarked') return s.bookmarked
              if (id === 'wrong') return s.lastAttempt?.isCorrect === false
              return s.revisionStatus === id
            }).length
            return (
              <button
                key={id}
                onClick={() => { setFilter(id); setIndex(0) }}
                className={`rounded-xl px-3 py-1.5 text-sm transition ${
                  filter === id
                    ? 'bg-gradient-to-r from-electric to-violet text-white'
                    : 'bg-navy/60 text-muted hover:text-soft'
                }`}
              >
                {label} ({count})
              </button>
            )
          })}
        </div>
      </GlassCard>

      {!current ? (
        <GlassCard className="p-8 text-center">
          <p className="text-muted">
            Nothing here yet. While practicing, bookmark questions or set their revision
            status (To Revise / Needs Review / Mastered) — or answer one wrong — and they
            will collect in this book for a second pass.
          </p>
        </GlassCard>
      ) : (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between gap-2 text-sm text-muted">
            <span>
              {current.exam}
              {current.year ? ` ${current.year}` : ''} · {current.subject}
            </span>
            <span>
              {safeIndex + 1} / {questions.length}
            </span>
          </div>

          <div className="mt-3 text-xs text-muted opacity-70">
            {current.chapter} · {current.topic}
          </div>

          <div className="mt-4 text-base leading-relaxed">
            <MathText text={current.questionText} />
          </div>

          {current.options.length > 0 && (
            <ul className="mt-4 space-y-2">
              {current.options.map((opt) => (
                <li key={opt.key} className="rounded-xl bg-navy/60 px-3 py-2 text-sm">
                  <span className="mr-2 font-semibold text-electric">{opt.key}.</span>
                  <MathText text={opt.text} />
                </li>
              ))}
            </ul>
          )}

          {current.solution && (
            <div className="mt-4 rounded-xl bg-violet/10 p-3 text-sm">
              <span className="font-semibold text-violet">Solution: </span>
              <MathText text={current.solution} />
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              onClick={() => toggleBookmark(current.id)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm transition ${
                states[current.id]?.bookmarked
                  ? 'bg-electric/20 text-electric'
                  : 'bg-navy/60 text-muted hover:text-soft'
              }`}
            >
              <Bookmark className="size-4" aria-hidden />
              {states[current.id]?.bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
            {(['to_revise', 'needs_review', 'mastered'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setRevisionStatus(current.id, states[current.id]?.revisionStatus === status ? 'none' : status)}
                className={`rounded-xl px-3 py-1.5 text-sm capitalize transition ${
                  states[current.id]?.revisionStatus === status
                    ? 'bg-violet/20 text-violet'
                    : 'bg-navy/60 text-muted hover:text-soft'
                }`}
              >
                {status.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <button
              onClick={goPrev}
              disabled={safeIndex === 0}
              className="flex items-center gap-1 rounded-xl bg-navy/60 px-3 py-1.5 text-sm text-muted transition hover:text-soft disabled:opacity-40"
            >
              <ChevronLeft className="size-4" aria-hidden /> Prev
            </button>
            <button
              onClick={goNext}
              disabled={safeIndex >= questions.length - 1}
              className="flex items-center gap-1 rounded-xl bg-navy/60 px-3 py-1.5 text-sm text-muted transition hover:text-soft disabled:opacity-40"
            >
              Next <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
        </GlassCard>
      )}
    </div>
  )
}
