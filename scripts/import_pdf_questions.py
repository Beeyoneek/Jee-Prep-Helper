#!/usr/bin/env python3
"""
BEEYONEEK Personal PDF Question Importer
Parses a local PDF (e.g., tough Physics questions PDF) into BEEYONEEK's UnifiedQuestion JSON schema.

Usage:
  python3 scripts/import_pdf_questions.py path/to/questions.pdf \
    --collection "Tough Physics Set" \
    --subject Physics \
    --chapter "Rotational Motion" \
    --difficulty Hard \
    --out tough_physics.json \
    --render-pages
"""

import argparse
import base64
import io
import json
import os
import re
from datetime import datetime, timezone
from pypdf import PdfReader

QUESTION_SPLIT_RE = re.compile(
    r'(?:^|\n)\s*(?:Q\.?\s*(\d+)\.?|(\d+)\.)\s+(?=[A-Z0-9\\(])',
    re.MULTILINE,
)

ANSWER_RE = re.compile(
    r'(?:^|\n)\s*(?:Answer|Ans\.?)\s*[:\-]\s*\(?([A-Da-d]|-?\d+(?:\.\d+)?)\)?',
    re.IGNORECASE | re.MULTILINE,
)

OPTION_RE = re.compile(
    r'\(([A-D1-4])\)\s*(.*?)(?=\s*\([A-D1-4]\)|\s*$)',
    re.DOTALL,
)


def render_page_png_data_url(pdf_path: str, page_index: int, scale: float = 1.5) -> str | None:
    try:
        import pypdfium2 as pdfium
        doc = pdfium.PdfDocument(pdf_path)
        page = doc[page_index]
        pil_img = page.render(scale=scale).to_pil()
        buf = io.BytesIO()
        pil_img.save(buf, format='PNG', optimize=True)
        b64 = base64.b64encode(buf.getvalue()).decode('ascii')
        return f'data:image/png;base64,{b64}'
    except Exception:
        return None


def parse_pdf_to_questions(
    pdf_path: str,
    collection_name: str,
    subject: str,
    chapter: str,
    topic: str,
    difficulty: str,
    render_pages: bool = False,
) -> list[dict]:
    reader = PdfReader(pdf_path)
    pdf_filename = os.path.basename(pdf_path)
    slug = re.sub(r'[^a-z0-9]+', '-', pdf_filename.lower()).strip('-')
    now_iso = datetime.now(timezone.utc).isoformat()
    questions: list[dict] = []

    for page_idx, page in enumerate(reader.pages):
        page_num = page_idx + 1
        raw_text = (page.extract_text() or '').strip()
        if not raw_text:
            continue

        page_data_url = render_page_png_data_url(pdf_path, page_idx) if render_pages else None
        matches = list(QUESTION_SPLIT_RE.finditer(raw_text))

        if not matches:
            questions.append({
                'id': f'personal-{slug}-p{page_num}-q1',
                'library': 'personal',
                'exam': 'Personal',
                'year': None,
                'subject': subject,
                'chapter': chapter,
                'topic': topic,
                'difficulty': difficulty,
                'questionNumber': f'P{page_num}',
                'questionType': 'single_mcq',
                'questionText': raw_text,
                'options': [],
                'correctAnswer': None,
                'diagrams': [
                    {
                        'id': f'{slug}-p{page_num}',
                        'caption': f'{pdf_filename} — Page {page_num}',
                        'dataUrl': page_data_url,
                        'hasDiagramInSource': True,
                    }
                ] if page_data_url else None,
                'markingScheme': {'correct': 4, 'incorrect': -1},
                'sourceName': f'Personal PDF: {pdf_filename}',
                'sourceUrl': '',
                'verificationStatus': 'unverified',
                'collectionName': collection_name,
                'pdfFileName': pdf_filename,
                'pdfPage': page_num,
                'createdAt': now_iso,
            })
            continue

        for idx, m in enumerate(matches):
            q_num = m.group(1) or m.group(2)
            start = m.end()
            end = matches[idx + 1].start() if idx + 1 < len(matches) else len(raw_text)
            block = raw_text[start:end].strip()

            # Extract optional inline Answer: line if present
            ans_match = ANSWER_RE.search(block)
            parsed_ans = None
            if ans_match:
                raw_ans = ans_match.group(1).strip()
                parsed_ans = raw_ans.upper() if raw_ans.isalpha() else raw_ans
                block = (block[:ans_match.start()] + '\n' + block[ans_match.end():]).strip()

            # Attempt to separate options if formatted as (A) ... (B) ...
            opt_matches = list(OPTION_RE.finditer(block))
            options = []
            q_body = block
            if len(opt_matches) >= 2:
                q_body = block[:opt_matches[0].start()].strip()
                key_map = {'1': 'A', '2': 'B', '3': 'C', '4': 'D'}
                for om in opt_matches[:4]:
                    k = key_map.get(om.group(1), om.group(1))
                    options.append({'key': k, 'text': ' '.join(om.group(2).split())})

            questions.append({
                'id': f'personal-{slug}-p{page_num}-q{q_num}-{idx}',
                'library': 'personal',
                'exam': 'Personal',
                'year': None,
                'subject': subject,
                'chapter': chapter,
                'topic': topic,
                'difficulty': difficulty,
                'questionNumber': int(q_num) if q_num.isdigit() else q_num,
                'questionType': 'single_mcq' if options else 'numerical',
                'questionText': ' '.join(q_body.split()),
                'options': options,
                'correctAnswer': parsed_ans,
                'diagrams': [
                    {
                        'id': f'{slug}-p{page_num}-q{q_num}',
                        'caption': f'{pdf_filename} — Page {page_num}',
                        'dataUrl': page_data_url,
                        'hasDiagramInSource': True,
                    }
                ] if page_data_url else None,
                'markingScheme': {'correct': 4, 'incorrect': -1 if options else 0},
                'sourceName': f'Personal PDF: {pdf_filename}',
                'sourceUrl': '',
                'verificationStatus': 'unverified',
                'collectionName': collection_name,
                'pdfFileName': pdf_filename,
                'pdfPage': page_num,
                'createdAt': now_iso,
            })

    return questions


def main() -> None:
    parser = argparse.ArgumentParser(description='Import a local PDF into BEEYONEEK JSON format.')
    parser.add_argument('pdf_path', help='Path to the PDF file')
    parser.add_argument('--collection', default='Tough Physics Set', help='Custom collection name')
    parser.add_argument('--subject', default='Physics', choices=['Physics', 'Chemistry', 'Mathematics'])
    parser.add_argument('--chapter', default='General', help='Default chapter label')
    parser.add_argument('--topic', default='Core Concepts', help='Default topic label')
    parser.add_argument('--difficulty', default='Hard', choices=['Easy', 'Medium', 'Hard', 'Unrated'])
    parser.add_argument('--render-pages', action='store_true', help='Embed page PNGs for diagram-heavy PDFs')
    parser.add_argument('--out', default='imported_questions.json', help='Output JSON path')
    args = parser.parse_args()

    items = parse_pdf_to_questions(
        pdf_path=args.pdf_path,
        collection_name=args.collection,
        subject=args.subject,
        chapter=args.chapter,
        topic=args.topic,
        difficulty=args.difficulty,
        render_pages=args.render_pages,
    )
    with open(args.out, 'w', encoding='utf-8') as f:
        json.dump(items, f, indent=2, ensure_ascii=False)
    print(f'Extracted {len(items)} question(s) from {args.pdf_path} -> {args.out}')


if __name__ == '__main__':
    main()
