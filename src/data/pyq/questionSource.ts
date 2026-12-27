/**
 * SWAPPABLE QUESTION SOURCE
 * =========================
 * This module is the single place where the app's question data comes from.
 * The app code (pages, hooks) imports only from './index' — never from here
 * directly. To replace the question set in the future:
 *
 *   1. Export a `UnifiedQuestion[]` from this file as `QUESTIONS`.
 *   2. Nothing else changes — index.ts re-exports it as PYQ_QUESTIONS.
 *
 * Current source: questionBank.json — 6,822 cleaned questions imported from
 * the user's JEE PYQ JSON (JEE Main + Advanced, 2007–2026), mapped to the
 * UnifiedQuestion schema. Questions with unusable text/options were dropped
 * during import (scripts/import_user_questions.cjs pipeline + cleanup).
 */
import type { UnifiedQuestion } from '../../types/questionBank'
import questionBankJson from './questionBank.json'

export const QUESTIONS: UnifiedQuestion[] = questionBankJson as UnifiedQuestion[]
