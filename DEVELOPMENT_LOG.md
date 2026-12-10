# Development log

## 2026-12-02 — Step 1
Starting point: empty workspace, no existing project.

### Decisions
- Own hash router (`useHashRoute`), no router dependency.
- Tailwind 4 with tokens in `src/index.css` (`@theme`); no tailwind.config file.
- Ambient light = radial gradients animated by transform, for Android performance.
- System font stack (Inter if installed); no web font download.
- All sample values live in `src/data/demo.ts`.
- Reduced-motion preference respected.

### Files created
- .gitignore
- index.html
- package.json
- public/favicon.svg
- src/App.tsx
- src/components/Ambient.tsx
- src/components/ButtonLink.tsx
- src/components/DemoBadge.tsx
- src/components/GlassCard.tsx
- src/components/Logo.tsx
- src/components/Navigation.tsx
- src/components/Progress.tsx
- src/components/Splash.tsx
- src/data/demo.ts
- src/hooks/useHashRoute.ts
- src/index.css
- src/main.tsx
- src/nav.ts
- src/pages/ComingSoon.tsx
- src/pages/Home.tsx
- src/vite-env.d.ts
- tsconfig.json
- vite.config.ts
- README.md
- PROJECT_STATUS.md
- DEVELOPMENT_LOG.md
- NEXT_SESSION_PROMPT.md

Modified: none. Deleted: none.

### Commands
Intended: `npm install`, `npm run dev`, `npm run build`. None could run in the creating session (no registry access). See PROJECT_STATUS.md for what was verified.

## 2026-12-02 — Step 2: exam and subject selection
### Decisions
- Exams and subjects moved to `src/data/catalog.ts`; `demo.ts` holds only sample numbers.
- Native radio inputs inside glass cards for accessibility.
- Hash router now returns `{ page, sub }`; next stage is `#/practice/next`.
- Changing exam keeps the chosen subject.

### Files
Created: src/data/catalog.ts, src/hooks/useSelection.ts, src/components/OptionCard.tsx, src/pages/Practice.tsx
Modified: src/App.tsx, src/hooks/useHashRoute.ts, src/data/demo.ts, src/pages/Home.tsx, src/nav.ts, package.json (version 0.2.0), README.md, PROJECT_STATUS.md, DEVELOPMENT_LOG.md, NEXT_SESSION_PROMPT.md
Deleted: none. New dependencies: none.

## 2026-12-02 — Step 3
Starting point: Step 2 codebase (`beeyoneek-step2.zip`).

### Decisions
- Created unified `UnifiedQuestion` schema (`src/types/questionBank.ts`) separating `library: 'pyq' | 'personal'` so PYQs and Personal Collections never mix.
- Built offline-safe `MathText.tsx` (`$LaTeX$`-to-Unicode/super-subscript renderer) so math renders cleanly before KaTeX is bundled in Step 4/5.
- Kept answer verification honest: tagged every question with `verified_official`, `verified_coaching`, `unverified`, `conflict`, or `bonus_dropped`; never invented missing answers or bypassed login-gated sites.
- Built both an in-app `PersonalImportModal` (single PDF-referenced entry + diagram upload + JSON bulk import) and `scripts/import_pdf_questions.py` (`pypdf` + `pypdfium2` page PNG rendering) for the upcoming tough Physics PDF.

### Files created/updated
- `src/types/questionBank.ts`
- `src/data/pyq/jeeAdvanced2025.ts`, `jeeAdvanced2023.ts`, `jeeMainData.ts`, `aieeeData.ts`, `index.ts`
- `src/hooks/usePersonalLibrary.ts`
- `src/components/MathText.tsx`, `src/components/PersonalImportModal.tsx`
- `src/pages/QuestionBank.tsx`, `src/pages/Practice.tsx`
- `scripts/import_pdf_questions.py`
- `docs/SOURCE_AUDIT.md`, `docs/COVERAGE_MATRIX.md`, `docs/MISSING_DATA_REPORT.md`, `docs/ANSWER_VERIFICATION_REPORT.md`
- `package.json`, `README.md`, `PROJECT_STATUS.md`, `DEVELOPMENT_LOG.md`, `NEXT_SESSION_PROMPT.md`
