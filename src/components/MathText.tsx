import { Fragment } from 'react'

const LATEX_MAP: Array<[RegExp, string]> = [
  [/\\mathbb\{R\}/g, 'ℝ'],
  [/\\mathbb\{N\}/g, 'ℕ'],
  [/\\mathbb\{Z\}/g, 'ℤ'],
  [/\\mathbb\{C\}/g, 'ℂ'],
  [/\\mathcal\{S\}/g, '𝒮'],
  [/\\Delta/g, 'Δ'],
  [/\\Sigma/g, 'Σ'],
  [/\\Omega/g, 'Ω'],
  [/\\alpha/g, 'α'],
  [/\\beta/g, 'β'],
  [/\\gamma/g, 'γ'],
  [/\\delta/g, 'δ'],
  [/\\epsilon/g, 'ε'],
  [/\\varepsilon/g, 'ε'],
  [/\\theta/g, 'θ'],
  [/\\lambda/g, 'λ'],
  [/\\mu/g, 'μ'],
  [/\\nu/g, 'ν'],
  [/\\pi/g, 'π'],
  [/\\rho/g, 'ρ'],
  [/\\sigma/g, 'σ'],
  [/\\tau/g, 'τ'],
  [/\\phi/g, 'φ'],
  [/\\omega/g, 'ω'],
  [/\\infty/g, '∞'],
  [/\\pm/g, '±'],
  [/\\times/g, '×'],
  [/\\cdot/g, '·'],
  [/\\le/g, '≤'],
  [/\\ge/g, '≥'],
  [/\\neq/g, '≠'],
  [/\\approx/g, '≈'],
  [/\\equiv/g, '≡'],
  [/\\to/g, '→'],
  [/\\implies/g, '⇒'],
  [/\\in/g, '∈'],
  [/\\notin/g, '∉'],
  [/\\cap/g, '∩'],
  [/\\cup/g, '∪'],
  [/\\subset/g, '⊂'],
  [/\\phi/g, '∅'],
  [/\\circ/g, '°'],
  [/\\gg/g, '≫'],
  [/\\ll/g, '≪'],
  [/\\sim/g, '~'],
  [/\\lor/g, '∨'],
  [/\\land/g, '∧'],
  [/\\int/g, '∫'],
  [/\\sum/g, '∑'],
  [/\\lim/g, 'lim'],
  [/\\sin/g, 'sin'],
  [/\\cos/g, 'cos'],
  [/\\tan/g, 'tan'],
  [/\\csc/g, 'csc'],
  [/\\sec/g, 'sec'],
  [/\\cot/g, 'cot'],
  [/\\log/g, 'log'],
  [/\\ln/g, 'ln'],
  [/\\arg/g, 'arg'],
  [/\\det/g, 'det'],
  [/\\text\{([^}]*)\}/g, '$1'],
  [/\\vec\{([^}]*)\}/g, '$1⃗'],
  [/\\hat\{([^}]*)\}/g, '$1̂'],
  [/\\overline\{([^}]*)\}/g, '$1̄'],
  [/\\left/g, ''],
  [/\\right/g, ''],
  [/\\;/g, ' '],
  [/\\,/g, ' '],
  [/\\!/g, ''],
]

function formatMathSegment(raw: string): string {
  let s = raw
  // Handle simple fractions \frac{a}{b} -> (a)/(b) or a/b
  s = s.replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
  s = s.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
  s = s.replace(/\\binom\{([^{}]+)\}\{([^{}]+)\}/g, 'C($1, $2)')
  s = s.replace(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g, '[$1]')
  s = s.replace(/\\\\/g, '; ')
  for (const [re, rep] of LATEX_MAP) {
    s = s.replace(re, rep)
  }
  s = s.replace(/[{}]/g, '')
  return s.trim()
}

export function MathText({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/(\$[^$]+\$)/g)
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
          const formatted = formatMathSegment(part.slice(1, -1))
          return (
            <span key={idx} className="font-mono text-[0.95em] text-soft/95">
              {formatted}
            </span>
          )
        }
        return <Fragment key={idx}>{part}</Fragment>
      })}
    </span>
  )
}
