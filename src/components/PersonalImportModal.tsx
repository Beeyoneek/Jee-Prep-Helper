import { useState, type ChangeEvent, type FormEvent } from 'react'
import { FileUp, ImagePlus, Plus, X } from 'lucide-react'
import type {
  DifficultyLevel,
  QuestionDiagram,
  QuestionType,
  SubjectName,
  UnifiedQuestion,
} from '../types/questionBank'

interface PersonalImportModalProps {
  open: boolean
  onClose: () => void
  onAddSingle: (q: Omit<UnifiedQuestion, 'library' | 'exam'>) => void
  onImportBatch: (items: UnifiedQuestion[], collectionName?: string, pdfFileName?: string) => number
}

const inputCls =
  'w-full rounded-xl border border-soft/15 bg-navy/80 px-3 py-2 text-sm text-soft placeholder:text-muted/60 focus:border-electric focus:outline-none'

export function PersonalImportModal({
  open,
  onClose,
  onAddSingle,
  onImportBatch,
}: PersonalImportModalProps) {
  const [tab, setTab] = useState<'manual' | 'json'>('manual')
  const [collectionName, setCollectionName] = useState('Tough Physics Set')
  const [subject, setSubject] = useState<SubjectName>('Physics')
  const [chapter, setChapter] = useState('Rotational Motion')
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Hard')
  const [questionType, setQuestionType] = useState<QuestionType>('single_mcq')
  const [pdfFileName, setPdfFileName] = useState('')
  const [pdfPage, setPdfPage] = useState<string>('1')
  const [questionNumber, setQuestionNumber] = useState('1')
  const [questionText, setQuestionText] = useState('')
  const [optA, setOptA] = useState('')
  const [optB, setOptB] = useState('')
  const [optC, setOptC] = useState('')
  const [optD, setOptD] = useState('')
  const [correctAnswer, setCorrectAnswer] = useState('')
  const [solution, setSolution] = useState('')
  const [diagrams, setDiagrams] = useState<QuestionDiagram[]>([])
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  if (!open) return null

  const handlePdfPick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPdfFileName(file.name)
    setStatusMsg(`Linked PDF "${file.name}". Enter page reference and question details below, or use scripts/import_pdf_questions.py to bulk-parse the PDF into JSON.`)
  }

  const handleDiagramPick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDiagrams((prev) => [
          ...prev,
          {
            id: `diag-${Date.now()}`,
            caption: file.name,
            dataUrl: reader.result as string,
            hasDiagramInSource: true,
          },
        ])
      }
    }
    reader.readAsDataURL(file)
  }

  const handleJsonImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const items: UnifiedQuestion[] = Array.isArray(parsed) ? parsed : parsed.questions ?? []
      if (!items.length) {
        setStatusMsg('No questions found in that JSON file.')
        return
      }
      const count = onImportBatch(items, collectionName.trim() || undefined, pdfFileName || file.name)
      setStatusMsg(`Imported ${count} question(s) into "${collectionName || 'Imported Collection'}".`)
    } catch {
      setStatusMsg('Could not parse JSON file. Ensure it matches the BEEYONEEK UnifiedQuestion[] schema.')
    }
  }

  const handleSubmitManual = (e: FormEvent) => {
    e.preventDefault()
    if (!questionText.trim()) {
      setStatusMsg('Please enter the question text.')
      return
    }
    const options =
      questionType === 'numerical' || questionType === 'integer'
        ? []
        : [
            { key: 'A', text: optA.trim() },
            { key: 'B', text: optB.trim() },
            { key: 'C', text: optC.trim() },
            { key: 'D', text: optD.trim() },
          ].filter((o) => o.text.length > 0)

    onAddSingle({
      id: `personal-${Date.now()}`,
      year: null,
      subject,
      chapter: chapter.trim() || 'General',
      topic: topic.trim() || 'Core Concepts',
      difficulty,
      questionNumber: questionNumber.trim() || 1,
      questionType,
      questionText: questionText.trim(),
      options,
      correctAnswer: correctAnswer.trim() ? correctAnswer.trim() : null,
      solution: solution.trim() || undefined,
      diagrams: diagrams.length ? diagrams : undefined,
      markingScheme: { correct: 4, incorrect: questionType === 'numerical' ? 0 : -1 },
      sourceName: pdfFileName ? `Personal PDF: ${pdfFileName}` : 'Personal Collection',
      sourceUrl: '',
      verificationStatus: correctAnswer.trim() ? 'verified_official' : 'unverified',
      collectionName: collectionName.trim() || 'My Collection',
      pdfFileName: pdfFileName.trim() || undefined,
      pdfPage: pdfPage ? Number(pdfPage) || undefined : undefined,
    })

    setQuestionText('')
    setOptA('')
    setOptB('')
    setOptC('')
    setOptD('')
    setCorrectAnswer('')
    setSolution('')
    setDiagrams([])
    setStatusMsg('Question added to My Personal Library.')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Import to Personal Question Library"
    >
      <div className="glass max-h-[90dvh] w-full max-w-2xl overflow-y-auto p-6">
        <div className="flex items-center justify-between gap-3 border-b border-soft/10 pb-3">
          <div>
            <h2 className="text-lg font-bold">Import to My Personal Library</h2>
            <p className="text-xs text-muted">
              Kept strictly separate from the JEE PYQ Library. Supports PDF references, diagrams, and bulk JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="rounded-xl border border-soft/15 p-2 text-muted hover:text-soft"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setTab('manual')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === 'manual' ? 'bg-electric text-soft' : 'border border-soft/15 bg-deep/70 text-muted'
            }`}
          >
            Add / Tag PDF Question
          </button>
          <button
            type="button"
            onClick={() => setTab('json')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === 'json' ? 'bg-electric text-soft' : 'border border-soft/15 bg-deep/70 text-muted'
            }`}
          >
            Bulk Import JSON (from PDF Parser)
          </button>
        </div>

        {statusMsg && (
          <div className="mt-3 rounded-xl border border-electric/30 bg-electric/10 px-3 py-2 text-xs text-soft">
            {statusMsg}
          </div>
        )}

        {tab === 'json' ? (
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Collection Name</label>
              <input
                value={collectionName}
                onChange={(e) => setCollectionName(e.target.value)}
                className={inputCls}
                placeholder="e.g. Tough Physics Questions"
              />
            </div>
            <div className="rounded-2xl border border-dashed border-soft/20 bg-navy/50 p-5 text-center">
              <FileUp className="mx-auto size-8 text-electric" />
              <p className="mt-2 text-sm font-medium">Upload parsed JSON from your PDF</p>
              <p className="mt-1 text-xs text-muted">
                Run <code className="text-soft">python3 scripts/import_pdf_questions.py your.pdf --collection &quot;Tough Physics&quot;</code> to generate a ready-to-import JSON file.
              </p>
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-violet px-4 py-2 text-xs font-semibold">
                <FileUp className="size-4" /> Choose JSON File
                <input type="file" accept=".json,application/json" onChange={handleJsonImport} className="hidden" />
              </label>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitManual} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-muted">Collection Name</label>
                <input
                  value={collectionName}
                  onChange={(e) => setCollectionName(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">Source PDF (optional)</label>
                <div className="flex gap-2">
                  <input
                    value={pdfFileName}
                    onChange={(e) => setPdfFileName(e.target.value)}
                    placeholder="tough-physics.pdf"
                    className={inputCls}
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center rounded-xl border border-soft/15 bg-deep/80 px-3 text-xs font-medium hover:border-electric">
                    Pick
                    <input type="file" accept=".pdf,application/pdf" onChange={handlePdfPick} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs text-muted">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as SubjectName)}
                  className={inputCls}
                >
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Mathematics">Mathematics</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                  className={inputCls}
                >
                  <option value="Hard">Hard</option>
                  <option value="Medium">Medium</option>
                  <option value="Easy">Easy</option>
                  <option value="Unrated">Unrated</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">PDF Page #</label>
                <input
                  type="number"
                  min={1}
                  value={pdfPage}
                  onChange={(e) => setPdfPage(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">Q. No.</label>
                <input
                  value={questionNumber}
                  onChange={(e) => setQuestionNumber(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-muted">Chapter</label>
                <input
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  className={inputCls}
                  placeholder="e.g. Rotational Motion"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">Topic</label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className={inputCls}
                  placeholder="e.g. Instantaneous Axis"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">Question Type</label>
                <select
                  value={questionType}
                  onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                  className={inputCls}
                >
                  <option value="single_mcq">Single Choice MCQ</option>
                  <option value="multi_mcq">Multiple Correct MCQ</option>
                  <option value="numerical">Numerical</option>
                  <option value="integer">Integer</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-muted">Question Text (supports $LaTeX$)</label>
              <textarea
                rows={3}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                className={inputCls}
                placeholder="Paste or type the question..."
              />
            </div>

            {questionType !== 'numerical' && questionType !== 'integer' && (
              <div className="grid gap-2 sm:grid-cols-2">
                <input value={optA} onChange={(e) => setOptA(e.target.value)} className={inputCls} placeholder="Option A" />
                <input value={optB} onChange={(e) => setOptB(e.target.value)} className={inputCls} placeholder="Option B" />
                <input value={optC} onChange={(e) => setOptC(e.target.value)} className={inputCls} placeholder="Option C" />
                <input value={optD} onChange={(e) => setOptD(e.target.value)} className={inputCls} placeholder="Option D" />
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-muted">Correct Answer (optional)</label>
                <input
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  className={inputCls}
                  placeholder="e.g. A, or 4.5"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">Attach Diagram / Screenshot</label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-soft/15 bg-deep/80 px-3 py-2 text-xs text-muted hover:text-soft">
                  <ImagePlus className="size-4 text-electric" />
                  <span>{diagrams.length ? `${diagrams.length} image(s) attached` : 'Add PNG/JPG diagram'}</span>
                  <input type="file" accept="image/*" onChange={handleDiagramPick} className="hidden" />
                </label>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-muted">Solution / Hint (optional)</label>
              <textarea
                rows={2}
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                className={inputCls}
                placeholder="Step-by-step solution..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-soft/15 px-4 py-2 text-xs font-semibold text-muted"
              >
                Close
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-electric to-violet px-5 py-2 text-xs font-semibold"
              >
                <Plus className="size-4" /> Save Question
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
