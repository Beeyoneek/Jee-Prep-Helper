# BEEYONEEK Step 3 — Answer Verification Report

## 1. Overall Verification Summary

| Verification Status | Count | Share | Meaning |
| :--- | :---: | :---: | :--- |
| `verified_official` | 40 | 44.4% | Verified directly against official IIT/NTA Final Answer Key |
| `verified_coaching` | 34 | 37.8% | Verified against FIITJEE solved paper keys & worked solutions |
| **Total Verified** | **74** | **82.2%** | Reliable answer key available |
| `unverified` | 10 | 11.1% | Official/public question text without accessible answer key |
| `conflict` | 4 | 4.4% | Source itself flags ambiguity, dual key, or missing correct option |
| `bonus_dropped` | 2 | 2.2% | Officially awarded `MARKS TO ALL` or `DROPPED` |
| **Total** | **90** | **100.0%** | — |

## 2. Questions Needing Review (16 Total)

### A. Conflicts (4)
1. `aieee-2008-phys-q84` (AIEEE 2008, Physics, Q84) — FIITJEE solution notes **no option is correct** (`correctAnswer: 'NO OPTION CORRECT'`).
2. `aieee-2012-math-q24` (AIEEE 2012, Mathematics, Q24) — FIITJEE prints **dual key (`2 or 4` / `B` or `D`)**.
3. `jee-main-2016-chem-q17` (JEE Main 2016 Offline Code F, Chemistry, Q17) — Source flags **question/option discrepancy**; needs cross-check with CBSE/NTA archival key.
4. `jee-main-2016-math-q48` (JEE Main 2016 Offline Code F, Mathematics, Q48) — Source flags **question/option discrepancy**; needs cross-check with CBSE/NTA archival key.

### B. Bonus / Dropped (2)
1. `jee-adv-2025-p2-phys-q4` (JEE Advanced 2025 Paper 2, Physics, Q4) — Official Final Answer Key specifies **`MARKS TO ALL`**.
2. `jee-main-2022-jul25s1-math-q3` (JEE Main 2022 25 Jul Shift 1, Mathematics, Q3) — Official/FIITJEE key marks question **`DROPPED`**.

### C. Unverified / Missing Answer Keys (10)
- **JEE Advanced 2023 Paper 2 (8 questions):** `jee-adv-2023-p2-math-q1`, `jee-adv-2023-p2-math-q2`, `jee-adv-2023-p2-phys-q1`, `jee-adv-2023-p2-phys-q2`, `jee-adv-2023-p2-phys-q3`, `jee-adv-2023-p2-chem-q2`, `jee-adv-2023-p2-chem-q5`, `jee-adv-2023-p2-chem-q10` — Official question PDF has no embedded answer key.
- **JEE Main 2024 9 Apr Shift 2 (2 questions):** `jee-main-2024-apr9s2-math-q1`, `jee-main-2024-apr9s2-math-q2` — Public preview only; answers are login-gated on `jeeneetpyqs.com`.

## 3. Deduplication Check
- Stem-based normalization across all 90 imported records in `src/data/pyq/index.ts` confirms **0 duplicate questions** (`PYQ_DUPLICATE_COUNT = 0`).
