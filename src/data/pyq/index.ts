import type { UnifiedQuestion } from '../../types/questionBank'
import { AIEEE_QUESTIONS } from './aieeeData'
import { JEE_ADV_2023_QUESTIONS } from './jeeAdvanced2023'
import { JEE_ADV_2025_QUESTIONS } from './jeeAdvanced2025'
import { JEE_MAIN_QUESTIONS } from './jeeMainData'

function normalizeStem(text: string): string {
  return text
    .toLowerCase()
    .replace(/\$+/g, '')
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 96)
}

function deduplicateQuestions(items: UnifiedQuestion[]): {
  questions: UnifiedQuestion[]
  duplicateCount: number
} {
  const seenIds = new Set<string>()
  const stemToId = new Map<string, string>()
  let duplicateCount = 0
  const result: UnifiedQuestion[] = []

  for (const q of items) {
    if (seenIds.has(q.id)) {
      duplicateCount += 1
      continue
    }
    seenIds.add(q.id)

    const stemKey = `${q.subject}:${normalizeStem(q.questionText)}`
    const existingGroup = stemToId.get(stemKey)
    if (existingGroup) {
      result.push({ ...q, duplicateGroupId: existingGroup })
    } else {
      stemToId.set(stemKey, q.id)
      result.push(q)
    }
  }
  return { questions: result, duplicateCount }
}

const RAW_PYQ_BANK: UnifiedQuestion[] = [
  ...JEE_ADV_2025_QUESTIONS,
  ...JEE_ADV_2023_QUESTIONS,
  ...JEE_MAIN_QUESTIONS,
  ...AIEEE_QUESTIONS,
]

const deduped = deduplicateQuestions(RAW_PYQ_BANK)

export const PYQ_QUESTIONS: UnifiedQuestion[] = deduped.questions
export const PYQ_DUPLICATE_COUNT: number = deduped.duplicateCount

export function getPyqStats(questions: UnifiedQuestion[] = PYQ_QUESTIONS) {
  const byExam: Record<string, number> = {}
  const bySubject: Record<string, number> = {}
  const byVerification: Record<string, number> = {}
  let verifiedCount = 0

  for (const q of questions) {
    byExam[q.exam] = (byExam[q.exam] ?? 0) + 1
    bySubject[q.subject] = (bySubject[q.subject] ?? 0) + 1
    byVerification[q.verificationStatus] = (byVerification[q.verificationStatus] ?? 0) + 1
    if (q.verificationStatus === 'verified_official' || q.verificationStatus === 'verified_coaching') {
      verifiedCount += 1
    }
  }

  return {
    total: questions.length,
    verifiedCount,
    byExam,
    bySubject,
    byVerification,
  }
}
