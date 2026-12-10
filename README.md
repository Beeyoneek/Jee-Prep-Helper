# BEEYONEEK
**Be Unique. Be Unstoppable.** A mobile-first JEE preparation and PYQ practice app. Current state: Step 3 of 10.

## Install and run
Needs Node.js 20.19+ (22 LTS recommended) and internet for the first install.

    npm install
    npm run dev        # open http://localhost:5173
    npm run build      # type-check + production build into dist/
    npm run preview    # serve the build

## Step 3: Question Bank & Personal PDF Importer
- **JEE PYQ Library**: 90 verified/audited questions across JEE Main (2016–2024), JEE Advanced (2023, 2025), and AIEEE (2008, 2012) with source attribution, marking schemes, and verification flags (`src/data/pyq/`).
- **My Personal Question Library**: Strictly separated `localStorage`-backed personal collections (`src/hooks/usePersonalLibrary.ts`) with an in-app PDF-referenced entry & JSON bulk-import modal (`src/components/PersonalImportModal.tsx`).
- **Offline PDF Parser CLI**: Convert any local PDF (such as a tough Physics questions PDF) into BEEYONEEK JSON with optional page-image rendering:

    python3 scripts/import_pdf_questions.py path/to/questions.pdf \
      --collection "Tough Physics Set" \
      --subject Physics \
      --chapter "Rotational Motion" \
      --difficulty Hard \
      --render-pages \
      --out tough_physics.json

  Then open **Practice -> Question Bank -> My Collection -> Import PDF / JSON** and load `tough_physics.json`.

## Reports
- `docs/SOURCE_AUDIT.md`
- `docs/COVERAGE_MATRIX.md`
- `docs/MISSING_DATA_REPORT.md`
- `docs/ANSWER_VERIFICATION_REPORT.md`

## Dependencies
react, react-dom, framer-motion, lucide-react. Dev: vite, @vitejs/plugin-react, tailwindcss, @tailwindcss/vite, typescript, @types/react, @types/react-dom.

## Test on an Android phone
1. Put laptop and phone on the same Wi-Fi.
2. Run `npm run dev -- --host`.
3. Open the printed "Network" address (like http://192.168.x.x:5173) in Chrome on the phone.
