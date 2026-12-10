# BEEYONEEK Step 3 — Source Audit

Date: 2026-12-02

## 1. User-Specified Sources

| Source | Status | Access Notes & Findings | Used in Dataset |
| :--- | :--- | :--- | :--- |
| [jeeadv.ac.in/archive.html](https://jeeadv.ac.in/archive.html) | Accessible (Official) | Official IIT JEE (Advanced) archive listing 2007–2025 Paper 1 & Paper 2 (plus AAT 2016–2025). 2025 Paper 1 & Paper 2 PDFs include official Final Answer Keys; 2023 Paper 2 PDF has questions only without embedded key. | Yes (49 questions: 41 from 2025, 8 from 2023) |
| [jeeneetpyqs.com](https://jeeneetpyqs.com/) | Partially Accessible (Login-Gated) | Independent IIT Madras student site. Public paper pages (e.g., [JEE Main 2024 9 Apr S2](https://jeeneetpyqs.com/paper/jee-main-2024-9-apr-shift-2)) expose 3 preview questions and gate full paper + "Show answer" behind Google Sign-In. Not bypassed. | Yes (2 preview questions from 2024 9 Apr S2, marked `unverified`) |
| [rankrizz.com](https://rankrizz.com/) | Partially Accessible (Login-Gated) | Homepage shows 1 interactive sample question; full question bank and mock tests require login. Not bypassed. | No (only 1 homepage sample) |
| [prepwiser.in](https://prepwiser.in/) | Accessible Index | Lists 11,645 JEE Main PYQs (2020–2026, 147 papers, 108 chapters) with chapter PDFs. | Audited for coverage reference |
| [jeemain.nta.nic.in](https://jeemain.nta.nic.in/) | Accessible (Official Portal) | Official NTA JEE Main portal with notices, 2025/2026 information bulletins, and archive links. | Audited for official reference |
| `https://github.com/Aldtor/Jee` | Inaccessible | Returned fetch error during audit. | No |
| `https://github.com/raydas970-hub/jee-main-pyq` | Inaccessible | Returned fetch error during audit. | No |
| `https://www.compasslearning.in/pyq/jee-main` | Inaccessible | Returned fetch error during audit. | No |
| `https://pyq.edloop.in/free-pdfs/` | Inaccessible | Returned fetch error during audit. | No |
| `https://jeevisionary.in/previous-year-papers/` | Inaccessible | Returned fetch error during audit. | No |

## 2. Supplemental Accessible Sources Used

To supplement inaccessible/login-gated URLs without bypassing any access controls or fabricating data, full publicly accessible solved paper PDFs were audited and ingested:

| Source PDF | Exam / Paper | Questions Ingested | Verification Tier |
| :--- | :--- | :---: | :--- |
| [FIITJEE Document_Pdf_77.pdf](https://cms.fiitjee.com/Resources/DownloadCentre/Document_Pdf_77.pdf) | AIEEE 2008 (Code C-5) | 7 | `verified_coaching` (1 conflict flagged: Q84) |
| [FIITJEE Document_Pdf_65.pdf](https://cms.fiitjee.com/Resources/DownloadCentre/Document_Pdf_65.pdf) | AIEEE 2012 (Set C) | 6 | `verified_coaching` (1 dual-key conflict: Math Q24) |
| [FIITJEE Document_Pdf_228.pdf](https://cms.fiitjee.com/Resources/DownloadCentre/Document_Pdf_228.pdf) | JEE Main 2016 (Offline Code F) | 7 | `verified_coaching` (2 conflicts flagged: Chem Q17, Math Q48) |
| [FIITJEE Document_Pdf_306.pdf](https://cms.fiitjee.com/Resources/DownloadCentre/Document_Pdf_306.pdf) | JEE Main 2017 (Offline Code D) | 6 | `verified_coaching` |
| [FIITJEE Document_Pdf_307.pdf](https://cms.fiitjee.com/Resources/DownloadCentre/Document_Pdf_307.pdf) | JEE Main 2018 (Offline Code D) | 6 | `verified_coaching` |
| [FIITJEE Document_Pdf_532.pdf](https://cms.fiitjee.com/Resources/DownloadCentre/Document_Pdf_532.pdf) | JEE Main 2022 (25 Jul Shift 1) | 7 | `verified_coaching` (1 dropped: Math Q3) |

## 3. Open-Web Repositories Discovered (Blocked by Environment Policy for Bulk Download)

- [github.com/Samkarya/online-exam-questions](https://github.com/Samkarya/online-exam-questions)
- [huggingface.co/datasets/eQOURSE/jee-main-questions](https://huggingface.co/datasets/eQOURSE/jee-main-questions)
- [huggingface.co/datasets/eQOURSE/jee-advanced-questions](https://huggingface.co/datasets/eQOURSE/jee-advanced-questions)

Note: Raw file downloads from `raw.githubusercontent.com` and `huggingface.co/.../resolve/` were blocked by environment policy during this session, and the sandbox VM has no outbound internet access. These repositories are documented as high-value candidates for local bulk ingestion in Step 9.
