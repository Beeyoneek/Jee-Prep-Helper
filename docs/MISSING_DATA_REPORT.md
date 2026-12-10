# BEEYONEEK Step 3 — Missing-Data Report

BEEYONEEK does not fabricate missing questions, shifts, answers, or solutions. All gaps below are explicitly reported.

## 1. Missing Years & Shifts by Exam

### JEE Main (Target: 2013 onwards)
- **Completely Missing Years (0 questions imported):** 2013, 2014, 2015, 2019, 2020, 2021, 2023, 2025, 2026.
- **Partial Years:**
  - **2016, 2017, 2018:** Only representative questions from single offline codes (Code F / Code D) imported; online shifts and full 90-question sets remain to be expanded.
  - **2022:** Only 25 July Shift 1 (7 representative questions) imported; all other June/July shifts are missing.
  - **2024:** Only 2 Mathematics preview questions from 9 April Shift 2 imported (remaining questions and answers on `jeeneetpyqs.com` are login-gated); all January & other April shifts are missing.

### JEE Advanced / IIT-JEE (Target: 2007 onwards, Paper 1 & Paper 2)
- **Completely Missing Years (0 questions imported):** 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2024.
  - Note: Official PDFs for 2007–2025 are listed on [jeeadv.ac.in/archive.html](https://jeeadv.ac.in/archive.html) and can be batch-ingested locally using `scripts/import_pdf_questions.py` or a dedicated parser.
- **Partial Years:**
  - **2023:** Only 8 questions from Paper 2 imported (Paper 1 missing; 2023 Paper 2 official PDF lacks an embedded answer key).
  - **2025:** 41 questions imported across Paper 1 & Paper 2 (official Paper 2 has 48 questions + Paper 1 has 48 questions; remaining questions can be appended to `src/data/pyq/jeeAdvanced2025.ts`).

### AIEEE (Target: 2007–2012, separately labelled)
- **Completely Missing Years (0 questions imported):** 2007, 2009, 2010, 2011.
- **Partial Years:**
  - **2008:** 7 representative questions from Paper Code C-5.
  - **2012:** 6 representative questions from Set C.

## 2. Missing Answers, Solutions & Diagrams
- **Missing Answers (`correctAnswer: null`, 10 questions):**
  - All 8 JEE Advanced 2023 Paper 2 questions (official question PDF does not embed the final key).
  - Both JEE Main 2024 (9 Apr S2) preview questions (answers are login-gated on `jeeneetpyqs.com`).
- **Diagrams:** Questions requiring geometric figures or circuit diagrams include `hasDiagramInSource: true` metadata notes so they can be paired with cropped figures or SVG diagrams in future passes without inventing visual geometry.
