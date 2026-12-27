/**
 * PYQ data entry point.
 *
 * The actual questions live in questionSource.ts (backed by questionBank.json).
 * App code imports only PYQ_QUESTIONS / getPyqStats from here — never the
 * data file directly — so the question set can be swapped by editing
 * questionSource.ts alone.
 */
import type { UnifiedQuestion } from '../../types/questionBank'
import { QUESTIONS } from './questionSource'

export const PYQ_QUESTIONS: UnifiedQuestion[] = QUESTIONS

export const PYQ_DUPLICATE_COUNT: number = 0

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
