import { useEffect, useState } from 'react'
import { EXAMS, SUBJECTS, type ExamId, type SubjectId } from '../data/catalog'

export interface Selection { exam: ExamId | null; subject: SubjectId | null }

const KEY = 'beeyoneek.selection.v1'

/** Reads saved choices; anything missing, malformed or unknown becomes null. */
function load(): Selection {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? 'null')
    const saved = (raw ?? {}) as Record<string, unknown>
    return {
      exam: EXAMS.find((e) => e.id === saved.exam)?.id ?? null,
      subject: SUBJECTS.find((s) => s.id === saved.subject)?.id ?? null,
    }
  } catch {
    return { exam: null, subject: null }
  }
}

export function useSelection() {
  const [selection, setSelection] = useState<Selection>(load)
  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(selection))
    } catch {
      /* storage blocked or full: the choice still works for this visit */
    }
  }, [selection])
  return [selection, setSelection] as const
}
