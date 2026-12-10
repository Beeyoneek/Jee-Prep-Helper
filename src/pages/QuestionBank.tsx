import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  FolderPlus,
  HelpCircle,
  Image as ImageIcon,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { MathText } from '../components/MathText'
import { PersonalImportModal } from '../components/PersonalImportModal'
import { PYQ_QUESTIONS, getPyqStats } from '../data/pyq'
import { usePersonalLibrary, useQuestionStates } from '../hooks/usePersonalLibrary'
import type {
  DifficultyLevel,
  ExamName,
  LibraryKind,
  RevisionStatus,
  SubjectName,
  UnifiedQuestion,
  VerificationStatus,
} from '../types/questionBank'

const SUBJECT_NAMES: SubjectName[] = ['Physics', 'Chemistry', 'Mathematics']

const selectCls =
  'w-full rounded-xl border border-soft/15 bg-navy/80 px-3 py-2 text-xs text-soft focus:border-electric focus:outline-none'

function verificationBadge(status: VerificationStatus) {
  switch (status) {
    case 'verified_official':
      return { label: 'Verified (Official Key)', cls: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300' }
    case 'verified_coaching':
      return { label: 'Verified (Coaching Key)', cls: 'border-sky-400/30 bg-sky-400/10 text-sky-300' }
    case 'conflict':
      return { label: 'Needs Review (Conflict)', cls: 'border-amber-400/30 bg-amber-400/10 text-amber-300' }
    case 'bonus_dropped':
      return { label: 'Bonus / Dropped', cls: 'border-violet/40 bg-violet/15 text-soft' }
    default:
      return { label: 'Unverified Key', cls: 'border-soft/20 bg-soft/5 text-muted' }
  }
}

export function QuestionBank({
  initialSubject,
  initialExam,
  onBack,
}: {
  initialSubject?: SubjectName
  initialExam?: 'main' | 'advanced'
  onBack?: () => void
}) {
  const [library, setLibrary] = useState<LibraryKind>('pyq')
  const [examFilter, setExamFilter] = useState<'ALL' | ExamName>(() =>
    initialExam === 'advanced' ? 'JEE Advanced' : initialExam === 'main' ? 'JEE Main' : 'ALL',
  )
  const [yearFilter, setYearFilter] = useState<string>('ALL')
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectName>(initialSubject ?? 'ALL')
  const [chapterFilter, setChapterFilter] = useState<string>('ALL')
  const [topicFilter, setTopicFilter] = useState<string>('ALL')
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | DifficultyLevel>('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'verified' | 'unverified' | 'review'>('ALL')
  const [revisionFilter, setRevisionFilter] = useState<'ALL' | 'bookmarked' | RevisionStatus>('ALL')
  const [collectionFilter, setCollectionFilter] = useState<string>('ALL')
  const [search, setSearch] = useState('')

  const [activeIndex, setActiveIndex] = useState(0)
  const [importOpen, setImportOpen] = useState(false)

  // Future-ready practice state (real interactive timer + selection, no fake analytics)
  const [selectedChoice, setSelectedChoice] = useState<string>('')
  const [checkedAnswer, setCheckedAnswer] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)

  const {
    personalQuestions,
    collections,
    addPersonalQuestion,
    importPersonalBatch,
    deletePersonalQuestion,
  } = usePersonalLibrary()
  const { states, toggleBookmark, setRevisionStatus, recordAttempt } = useQuestionStates()

  const pyqStats = useMemo(() => getPyqStats(PYQ_QUESTIONS), [])

  const activePool = library === 'pyq' ? PYQ_QUESTIONS : personalQuestions

  const availableYears = useMemo(() => {
    const yrs = new Set<number>()
    for (const q of activePool) {
      if (q.year !== null) yrs.add(q.year)
    }
    return Array.from(yrs).sort((a, b) => b - a)
  }, [activePool])

  const availableChapters = useMemo(() => {
    const chaps = new Set<string>()
    for (const q of activePool) {
      if (subjectFilter === 'ALL' || q.subject === subjectFilter) {
        chaps.add(q.chapter)
      }
    }
    return Array.from(chaps).sort()
  }, [activePool, subjectFilter])

  const availableTopics = useMemo(() => {
    const tops = new Set<string>()
    for (const q of activePool) {
      if (
        (subjectFilter === 'ALL' || q.subject === subjectFilter) &&
        (chapterFilter === 'ALL' || q.chapter === chapterFilter)
      ) {
        tops.add(q.topic)
      }
    }
    return Array.from(tops).sort()
  }, [activePool, subjectFilter, chapterFilter])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return activePool.filter((q) => {
      if (library === 'pyq' && examFilter !== 'ALL' && q.exam !== examFilter) return false
      if (library === 'pyq' && yearFilter !== 'ALL' && String(q.year) !== yearFilter) return false
      if (library === 'personal' && collectionFilter !== 'ALL' && q.collectionName !== collectionFilter) return false
      if (subjectFilter !== 'ALL' && q.subject !== subjectFilter) return false
      if (chapterFilter !== 'ALL' && q.chapter !== chapterFilter) return false
      if (topicFilter !== 'ALL' && q.topic !== topicFilter) return false
      if (difficultyFilter !== 'ALL' && q.difficulty !== difficultyFilter) return false

      if (statusFilter === 'verified') {
        if (q.verificationStatus !== 'verified_official' && q.verificationStatus !== 'verified_coaching') return false
      } else if (statusFilter === 'unverified') {
        if (q.verificationStatus !== 'unverified') return false
      } else if (statusFilter === 'review') {
        if (q.verificationStatus !== 'conflict' && q.verificationStatus !== 'bonus_dropped') return false
      }

      const st = states[q.id]
      if (revisionFilter === 'bookmarked' && !st?.bookmarked) return false
      if (
        revisionFilter !== 'ALL' &&
        revisionFilter !== 'bookmarked' &&
        (st?.revisionStatus ?? 'none') !== revisionFilter
      ) {
        return false
      }

      if (term) {
        const hay = `${q.questionText} ${q.chapter} ${q.topic} ${q.sourceName} ${q.exam} ${q.year ?? ''} ${q.collectionName ?? ''}`.toLowerCase()
        if (!hay.includes(term)) return false
      }
      return true
    })
  }, [
    activePool,
    library,
    examFilter,
    yearFilter,
    collectionFilter,
    subjectFilter,
    chapterFilter,
    topicFilter,
    difficultyFilter,
    statusFilter,
    revisionFilter,
    search,
    states,
  ])

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0
  const current: UnifiedQuestion | undefined = filtered[safeIndex]
  const currentState = current ? states[current.id] : undefined

  // Reset per-question interaction state when navigating
  useEffect(() => {
    setSelectedChoice('')
    setCheckedAnswer(false)
    setShowSolution(false)
    setElapsedSec(0)
    setTimerRunning(false)
  }, [current?.id])

  // Real stopwatch timer when user activates it
  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [timerRunning])

  const handleCheckAnswer = () => {
    if (!current || !selectedChoice) return
    setCheckedAnswer(true)
    setTimerRunning(false)
    let isCorrect: boolean | undefined = undefined
    if (current.correctAnswer !== null) {
      if (Array.isArray(current.correctAnswer)) {
        const picked = selectedChoice
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
          .sort()
        const target = [...current.correctAnswer].map((s) => s.toUpperCase()).sort()
        isCorrect = picked.length === target.length && picked.every((v, i) => v === target[i])
      } else if (
        current.correctAnswer !== 'MARKS TO ALL' &&
        current.correctAnswer !== 'DROPPED' &&
        current.correctAnswer !== 'NO OPTION CORRECT'
      ) {
        isCorrect = selectedChoice.trim().toUpperCase() === current.correctAnswer.trim().toUpperCase()
      }
    }
    recordAttempt(current.id, selectedChoice, isCorrect, elapsedSec)
  }

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const badge = current ? verificationBadge(current.verificationStatus) : null

  return (
    <div className="space-y-5">
      {/* Header & Library Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-soft"
            >
              <ArrowLeft className="size-3.5" /> Change exam / subject
            </button>
          )}
          <h1 className="text-2xl font-bold tracking-tight">Question Bank</h1>
          <p className="mt-0.5 text-xs text-muted">
            {pyqStats.total} verified/audited PYQs across JEE Main, JEE Advanced &amp; AIEEE · {personalQuestions.length} personal questions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-2xl border border-soft/10 bg-deep/80 p-1">
            <button
              type="button"
              onClick={() => {
                setLibrary('pyq')
                setActiveIndex(0)
              }}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                library === 'pyq' ? 'bg-gradient-to-r from-electric to-violet text-soft' : 'text-muted hover:text-soft'
              }`}
            >
              JEE PYQ Library ({PYQ_QUESTIONS.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setLibrary('personal')
                setActiveIndex(0)
              }}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                library === 'personal' ? 'bg-gradient-to-r from-electric to-violet text-soft' : 'text-muted hover:text-soft'
              }`}
            >
              My Personal Library ({personalQuestions.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-electric/40 bg-electric/15 px-4 py-2 text-xs font-semibold text-soft transition hover:bg-electric/25"
          >
            <FolderPlus className="size-4 text-electric" /> Import PDF / Personal
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <GlassCard className="space-y-3 p-4">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setActiveIndex(0)
              }}
              placeholder="Search question text, chapter, topic, or source..."
              className="w-full rounded-xl border border-soft/15 bg-navy/80 py-2 pr-3 pl-9 text-xs text-soft placeholder:text-muted/60 focus:border-electric focus:outline-none"
            />
          </div>

          {library === 'pyq' ? (
            <>
              <select
                aria-label="Filter by exam"
                value={examFilter}
                onChange={(e) => {
                  setExamFilter(e.target.value as 'ALL' | ExamName)
                  setActiveIndex(0)
                }}
                className={selectCls}
              >
                <option value="ALL">All Exams (Main / Adv / AIEEE)</option>
                <option value="JEE Main">JEE Main (2013+)</option>
                <option value="JEE Advanced">JEE Advanced (2007+)</option>
                <option value="AIEEE">AIEEE (2007–2012)</option>
              </select>

              <select
                aria-label="Filter by year"
                value={yearFilter}
                onChange={(e) => {
                  setYearFilter(e.target.value)
                  setActiveIndex(0)
                }}
                className={selectCls}
              >
                <option value="ALL">All Years</option>
                {availableYears.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <select
              aria-label="Filter by collection"
              value={collectionFilter}
              onChange={(e) => {
                setCollectionFilter(e.target.value)
                setActiveIndex(0)
              }}
              className={`${selectCls} sm:col-span-2`}
            >
              <option value="ALL">All Personal Collections</option>
              {collections.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <select
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value as 'ALL' | SubjectName)
              setChapterFilter('ALL')
              setTopicFilter('ALL')
              setActiveIndex(0)
            }}
            className={selectCls}
          >
            <option value="ALL">All Subjects</option>
            {SUBJECT_NAMES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by chapter"
            value={chapterFilter}
            onChange={(e) => {
              setChapterFilter(e.target.value)
              setTopicFilter('ALL')
              setActiveIndex(0)
            }}
            className={selectCls}
          >
            <option value="ALL">All Chapters ({availableChapters.length})</option>
            {availableChapters.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by topic"
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value)
              setActiveIndex(0)
            }}
            className={selectCls}
          >
            <option value="ALL">All Topics ({availableTopics.length})</option>
            {availableTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => {
              setDifficultyFilter(e.target.value as 'ALL' | DifficultyLevel)
              setActiveIndex(0)
            }}
            className={selectCls}
          >
            <option value="ALL">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
            <option value="Unrated">Unrated</option>
          </select>

          <select
            aria-label="Filter by verification"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | 'verified' | 'unverified' | 'review')
              setActiveIndex(0)
            }}
            className={selectCls}
          >
            <option value="ALL">All Key Statuses</option>
            <option value="verified">Verified Keys</option>
            <option value="unverified">Unverified Keys</option>
            <option value="review">Conflicts / Bonus</option>
          </select>

          <select
            aria-label="Filter by bookmark or revision"
            value={revisionFilter}
            onChange={(e) => {
              setRevisionFilter(e.target.value as 'ALL' | 'bookmarked' | RevisionStatus)
              setActiveIndex(0)
            }}
            className={selectCls}
          >
            <option value="ALL">All Revision States</option>
            <option value="bookmarked">Bookmarked Only</option>
            <option value="to_revise">To Revise</option>
            <option value="mastered">Mastered</option>
            <option value="needs_review">Needs Review</option>
          </select>
        </div>
      </GlassCard>

      {/* Main Content Area */}
      {filtered.length === 0 ? (
        <GlassCard className="py-10 text-center">
          <BookOpen className="mx-auto size-10 text-muted" />
          <h2 className="mt-3 text-lg font-semibold">
            {library === 'personal' && personalQuestions.length === 0
              ? 'Your Personal Question Library is empty'
              : 'No questions match the current filters'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-muted">
            {library === 'personal' && personalQuestions.length === 0
              ? 'Use "Import PDF / Personal" to add questions from your Physics PDFs or import a JSON batch generated by scripts/import_pdf_questions.py.'
              : 'Try clearing one of the subject, year, or verification filters.'}
          </p>
          {library === 'personal' && (
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-electric to-violet px-5 py-2.5 text-xs font-semibold"
            >
              <FolderPlus className="size-4" /> Import Personal Questions
            </button>
          )}
        </GlassCard>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
          {/* Question Navigator Sidebar */}
          <GlassCard className="h-fit p-3.5">
            <div className="mb-2.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-soft">
                Questions ({filtered.length})
              </span>
              <span className="text-muted">
                {safeIndex + 1} / {filtered.length}
              </span>
            </div>
            <div className="grid max-h-[340px] grid-cols-5 gap-1.5 overflow-y-auto pr-1 lg:grid-cols-4">
              {filtered.map((q, idx) => {
                const st = states[q.id]
                const active = idx === safeIndex
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    title={`${q.exam} ${q.year ?? ''} · ${q.chapter}`}
                    className={`relative flex h-9 items-center justify-center rounded-xl border text-xs font-semibold transition ${
                      active
                        ? 'border-electric bg-electric/25 text-soft'
                        : 'border-soft/10 bg-navy/60 text-muted hover:border-soft/30 hover:text-soft'
                    }`}
                  >
                    {idx + 1}
                    {st?.bookmarked && (
                      <span className="absolute top-1 right-1 size-1.5 rounded-full bg-amber-400" />
                    )}
                  </button>
                )
              })}
            </div>
          </GlassCard>

          {/* Active Question Card */}
          {current && (
            <GlassCard className="space-y-4 p-5">
              {/* Metadata Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-soft/10 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-electric/20 px-2.5 py-1 text-[11px] font-semibold text-electric">
                    {current.exam} {current.year ?? ''}
                  </span>
                  {current.paper && (
                    <span className="rounded-lg border border-soft/15 px-2 py-1 text-[11px] text-muted">
                      {current.paper}
                    </span>
                  )}
                  {current.shift && (
                    <span className="rounded-lg border border-soft/15 px-2 py-1 text-[11px] text-muted">
                      {current.shift}
                    </span>
                  )}
                  <span className="rounded-lg bg-violet/20 px-2.5 py-1 text-[11px] font-semibold text-soft">
                    {current.subject}
                  </span>
                  <span className="rounded-lg border border-soft/15 px-2 py-1 text-[11px] text-muted">
                    {current.difficulty}
                  </span>
                  <span className="rounded-lg border border-soft/15 px-2 py-1 text-[11px] text-muted">
                    +{current.markingScheme.correct} / {current.markingScheme.incorrect}
                  </span>
                  {badge && (
                    <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${badge.cls}`}>
                      {current.verificationStatus.startsWith('verified') ? (
                        <CheckCircle2 className="size-3" />
                      ) : current.verificationStatus === 'conflict' ? (
                        <AlertTriangle className="size-3" />
                      ) : (
                        <HelpCircle className="size-3" />
                      )}
                      {badge.label}
                    </span>
                  )}
                </div>

                {/* Actions: Timer, Bookmark, Revision, Delete (personal only) */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-mono transition ${
                      timerRunning
                        ? 'border-electric/50 bg-electric/15 text-soft'
                        : 'border-soft/15 bg-navy/70 text-muted hover:text-soft'
                    }`}
                    title="Toggle question stopwatch (future practice engine hook)"
                  >
                    <Clock className="size-3.5" />
                    {formatTimer(elapsedSec)}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(current.id)}
                    aria-pressed={!!currentState?.bookmarked}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs transition ${
                      currentState?.bookmarked
                        ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                        : 'border-soft/15 bg-navy/70 text-muted hover:text-soft'
                    }`}
                  >
                    <Bookmark className="size-3.5" />
                    {currentState?.bookmarked ? 'Saved' : 'Bookmark'}
                  </button>

                  <select
                    aria-label="Revision status"
                    value={currentState?.revisionStatus ?? 'none'}
                    onChange={(e) => setRevisionStatus(current.id, e.target.value as RevisionStatus)}
                    className="rounded-xl border border-soft/15 bg-navy/80 px-2.5 py-1.5 text-xs text-soft focus:border-electric focus:outline-none"
                  >
                    <option value="none">Revision: None</option>
                    <option value="to_revise">To Revise</option>
                    <option value="mastered">Mastered</option>
                    <option value="needs_review">Needs Review</option>
                  </select>

                  {current.library === 'personal' && (
                    <button
                      type="button"
                      onClick={() => deletePersonalQuestion(current.id)}
                      title="Remove from Personal Library"
                      className="rounded-xl border border-red-400/25 p-1.5 text-red-300 hover:bg-red-400/10"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Chapter / Topic / PDF Reference */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>
                  <strong className="text-soft">{current.chapter}</strong> · {current.topic} · Q.{current.questionNumber}
                </span>
                {current.pdfFileName && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-soft/10 bg-navy/60 px-2 py-0.5 text-[11px]">
                    <FileText className="size-3 text-electric" />
                    {current.pdfFileName}
                    {current.pdfPage ? ` (Page ${current.pdfPage})` : ''}
                  </span>
                )}
              </div>

              {/* Question Body */}
              <div className="rounded-2xl border border-soft/10 bg-navy/60 p-4 text-sm leading-relaxed text-soft">
                <MathText text={current.questionText} />
              </div>

              {/* Diagrams */}
              {current.diagrams && current.diagrams.length > 0 && (
                <div className="space-y-2">
                  {current.diagrams.map((d) => (
                    <div
                      key={d.id}
                      className="rounded-2xl border border-soft/10 bg-navy/50 p-3 text-xs text-muted"
                    >
                      {d.dataUrl ? (
                        <img
                          src={d.dataUrl}
                          alt={d.caption}
                          className="max-h-72 rounded-xl border border-soft/10 object-contain"
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          <ImageIcon className="size-4 text-electric" />
                          <span>
                            Diagram in original paper: <strong className="text-soft">{d.caption}</strong> (view source PDF for figure)
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Options or Numerical Input */}
              {current.options.length > 0 ? (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {current.options.map((opt) => {
                    const isPicked = selectedChoice === opt.key
                    const isCorrectOpt =
                      checkedAnswer &&
                      (Array.isArray(current.correctAnswer)
                        ? current.correctAnswer.includes(opt.key)
                        : current.correctAnswer === opt.key)
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setSelectedChoice(opt.key)
                          setCheckedAnswer(false)
                        }}
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left text-sm transition ${
                          isCorrectOpt
                            ? 'border-emerald-400/60 bg-emerald-400/15'
                            : isPicked
                              ? 'border-electric bg-electric/20'
                              : 'border-soft/10 bg-deep/60 hover:border-soft/25'
                        }`}
                      >
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-soft/20 text-xs font-bold">
                          {opt.key}
                        </span>
                        <MathText text={opt.text} className="pt-0.5 leading-snug" />
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    value={selectedChoice}
                    onChange={(e) => {
                      setSelectedChoice(e.target.value)
                      setCheckedAnswer(false)
                    }}
                    placeholder="Enter numerical / integer answer..."
                    className="w-64 rounded-xl border border-soft/15 bg-navy/80 px-3 py-2 text-sm text-soft focus:border-electric focus:outline-none"
                  />
                  {current.questionType === 'multi_mcq' && (
                    <span className="text-xs text-muted">For multi-correct, separate keys with commas (e.g. A, C)</span>
                  )}
                </div>
              )}

              {/* Check Answer & Solution Controls */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={!selectedChoice}
                  onClick={handleCheckAnswer}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-electric to-violet px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Sparkles className="size-3.5" /> Check Answer
                </button>

                {current.solution && (
                  <button
                    type="button"
                    onClick={() => setShowSolution((s) => !s)}
                    className="rounded-xl border border-soft/15 bg-deep/80 px-4 py-2 text-xs font-semibold text-soft hover:border-electric/50"
                  >
                    {showSolution ? 'Hide Solution' : 'Show Solution'}
                  </button>
                )}

                {checkedAnswer && (
                  <span className="text-xs font-medium">
                    {current.correctAnswer === null ? (
                      <span className="text-amber-300">
                        Answer key unverified in source — recorded your attempt without grading.
                      </span>
                    ) : (
                      <span className="text-emerald-300">
                        Key: {Array.isArray(current.correctAnswer) ? current.correctAnswer.join(', ') : current.correctAnswer}
                        {current.answerRange ? ` (Range: ${current.answerRange})` : ''}
                      </span>
                    )}
                  </span>
                )}
              </div>

              {current.verificationNote && (
                <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                  <strong>Note:</strong> {current.verificationNote}
                </div>
              )}

              {showSolution && current.solution && (
                <div className="rounded-2xl border border-electric/30 bg-electric/10 p-4 text-xs leading-relaxed text-soft">
                  <div className="mb-1 font-semibold text-electric">Solution</div>
                  <MathText text={current.solution} />
                </div>
              )}

              {/* Footer: Source Provenance & Prev/Next */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-soft/10 pt-3">
                <div className="text-[11px] text-muted">
                  Source:{' '}
                  {current.sourceUrl ? (
                    <a
                      href={current.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-electric hover:underline"
                    >
                      {current.sourceName} <ExternalLink className="size-3" />
                    </a>
                  ) : (
                    <span>{current.sourceName}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeIndex === 0}
                    onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-soft/15 bg-deep/80 px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                  >
                    <ChevronLeft className="size-4" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={safeIndex >= filtered.length - 1}
                    onClick={() => setActiveIndex((i) => Math.min(filtered.length - 1, i + 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-soft/15 bg-deep/80 px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                  >
                    Next <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      )}

      <PersonalImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onAddSingle={addPersonalQuestion}
        onImportBatch={importPersonalBatch}
      />
    </div>
  )
}
