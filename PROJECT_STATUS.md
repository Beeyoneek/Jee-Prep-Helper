# Project status
**Milestone:** Step 3 written (2026-12-02). Question Bank, unified schema, initial 90-question PYQ dataset, Personal PDF/JSON import foundation, and audit reports complete. Awaiting first real `npm install` + `npm run build` on user's machine.

## Completed
- **Step 1**: Logo, wordmark, favicon; dark frosted-glass design system; ambient background; splash; responsive navigation (hash routing); home dashboard; placeholder pages.
- **Step 2**: Exam and subject selection on Practice, saved choices (`beeyoneek.selection.v1`), Continue/Back.
- **Step 3**:
  - Unified question schema (`src/types/questionBank.ts`) supporting MCQ, multi-correct, numerical, integer, matrix-match, marking schemes, diagrams, source provenance, and verification status.
  - Imported PYQ dataset (`src/data/pyq/`): 90 actual questions (49 JEE Advanced, 28 JEE Main, 13 AIEEE; 74 verified answers, 16 flagged for review/missing keys; 0 duplicates).
  - Personal Question Library (`src/hooks/usePersonalLibrary.ts`) kept strictly separate from PYQs, with `PersonalImportModal.tsx` and `scripts/import_pdf_questions.py` (Python CLI using `pypdf` + `pypdfium2`).
  - Question Bank UI (`src/pages/QuestionBank.tsx`, mounted at `#/practice/next`) with library switcher, exam/year/subject/chapter/topic/difficulty/verification/revision filters, search, navigator grid, per-question timer, answer checking, solution toggle, bookmarks, and revision status.
  - Reports in `docs/`: `SOURCE_AUDIT.md`, `COVERAGE_MATRIX.md`, `MISSING_DATA_REPORT.md`, `ANSWER_VERIFICATION_REPORT.md`.

## Pending
Steps 4–10: dedicated Practice Arena polish, full-paper/multi-shift PYQ bulk expansion, Insights analytics wiring, Revision mistake book wiring, auth/profiles/leaderboard, cloud database/sync, PWA/Android/monetization.

## Verification
- **Done in VM**:
  - Verified exact question counts (90 total: 49 JEE Advanced, 28 JEE Main, 13 AIEEE), verification distribution (40 official, 34 coaching, 10 unverified, 4 conflict, 2 bonus/dropped), and 0 broken relative imports across `src/`.
  - Tested `scripts/import_pdf_questions.py` on generated sample PDFs (both numbered `Q1.`/`Q2.` MCQs + numericals with `--render-pages` and unnumbered fallback pages).
- **NOT done in VM (offline sandbox has no `node_modules` / internet)**:
  - `npm install`, `tsc`, `vite build`, and live browser rendering of Step 3 components.

## Known issues
- PYQ coverage is currently a verified 90-question foundation across 9 exam-year cohorts; remaining years/shifts are documented in `docs/MISSING_DATA_REPORT.md` and can be expanded via local scripts without altering the schema.
- `package-lock.json` will be generated on first `npm install`.
