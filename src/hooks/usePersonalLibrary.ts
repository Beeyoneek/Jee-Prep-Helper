import { useCallback, useEffect, useState } from 'react'
import type {
  PersonalCollection,
  RevisionStatus,
  UnifiedQuestion,
  UserQuestionState,
} from '../types/questionBank'

const PERSONAL_QUESTIONS_KEY = 'beeyoneek.personal.questions.v1'
const PERSONAL_COLLECTIONS_KEY = 'beeyoneek.personal.collections.v1'
const QUESTION_STATE_KEY = 'beeyoneek.questionState.v1'

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage quota exceeded or unavailable; fail gracefully without crashing UI
  }
}

export function usePersonalLibrary() {
  const [questions, setQuestions] = useState<UnifiedQuestion[]>(() =>
    safeReadJson<UnifiedQuestion[]>(PERSONAL_QUESTIONS_KEY, []),
  )
  const [collections, setCollections] = useState<PersonalCollection[]>(() =>
    safeReadJson<PersonalCollection[]>(PERSONAL_COLLECTIONS_KEY, []),
  )

  useEffect(() => {
    safeWriteJson(PERSONAL_QUESTIONS_KEY, questions)
  }, [questions])

  useEffect(() => {
    safeWriteJson(PERSONAL_COLLECTIONS_KEY, collections)
  }, [collections])

  const addPersonalQuestion = useCallback((q: Omit<UnifiedQuestion, 'library' | 'exam'>) => {
    const record: UnifiedQuestion = {
      ...q,
      library: 'personal',
      exam: 'Personal',
      createdAt: q.createdAt ?? new Date().toISOString(),
    }
    setQuestions((prev) => [record, ...prev])
    if (record.collectionName) {
      setCollections((prev) => {
        if (prev.some((c) => c.name.toLowerCase() === record.collectionName!.toLowerCase())) {
          return prev
        }
        return [
          {
            id: `col-${Date.now()}`,
            name: record.collectionName!,
            subject: record.subject,
            pdfFileName: record.pdfFileName,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]
      })
    }
    return record
  }, [])

  const importPersonalBatch = useCallback(
    (items: UnifiedQuestion[], collectionName?: string, pdfFileName?: string) => {
      const normalized: UnifiedQuestion[] = items.map((item, idx) => ({
        ...item,
        id: item.id || `personal-${Date.now()}-${idx}`,
        library: 'personal',
        exam: 'Personal',
        collectionName: item.collectionName || collectionName || 'Imported Collection',
        pdfFileName: item.pdfFileName || pdfFileName,
        createdAt: item.createdAt || new Date().toISOString(),
      }))

      setQuestions((prev) => {
        const existingIds = new Set(prev.map((p) => p.id))
        const fresh = normalized.filter((n) => !existingIds.has(n.id))
        return [...fresh, ...prev]
      })

      const colName = collectionName || normalized[0]?.collectionName
      if (colName) {
        setCollections((prev) => {
          if (prev.some((c) => c.name.toLowerCase() === colName.toLowerCase())) return prev
          return [
            {
              id: `col-${Date.now()}`,
              name: colName,
              subject: normalized[0]?.subject,
              pdfFileName,
              createdAt: new Date().toISOString(),
            },
            ...prev,
          ]
        })
      }
      return normalized.length
    },
    [],
  )

  const deletePersonalQuestion = useCallback((id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id))
  }, [])

  return {
    personalQuestions: questions,
    collections,
    addPersonalQuestion,
    importPersonalBatch,
    deletePersonalQuestion,
  }
}

export function useQuestionStates() {
  const [states, setStates] = useState<Record<string, UserQuestionState>>(() =>
    safeReadJson<Record<string, UserQuestionState>>(QUESTION_STATE_KEY, {}),
  )

  useEffect(() => {
    safeWriteJson(QUESTION_STATE_KEY, states)
  }, [states])

  const toggleBookmark = useCallback((id: string) => {
    setStates((prev) => {
      const cur = prev[id] ?? { bookmarked: false, revisionStatus: 'none' }
      return {
        ...prev,
        [id]: { ...cur, bookmarked: !cur.bookmarked },
      }
    })
  }, [])

  const setRevisionStatus = useCallback((id: string, revisionStatus: RevisionStatus) => {
    setStates((prev) => {
      const cur = prev[id] ?? { bookmarked: false, revisionStatus: 'none' }
      return {
        ...prev,
        [id]: { ...cur, revisionStatus },
      }
    })
  }, [])

  const recordAttempt = useCallback(
    (id: string, selectedAnswer: string | string[], isCorrect: boolean | undefined, timeSpentSec: number) => {
      setStates((prev) => {
        const cur = prev[id] ?? { bookmarked: false, revisionStatus: 'none' }
        return {
          ...prev,
          [id]: {
            ...cur,
            lastAttempt: {
              selectedAnswer,
              isCorrect,
              timeSpentSec,
              attemptedAt: new Date().toISOString(),
            },
          },
        }
      })
    },
    [],
  )

  return { states, toggleBookmark, setRevisionStatus, recordAttempt }
}
