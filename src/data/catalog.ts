/** Real app configuration: the exams and subjects a user can choose. */
import { Atom, FlaskConical, Gem, Sigma, Zap, type LucideIcon } from 'lucide-react'

export type ExamId = 'main' | 'advanced'
export type SubjectId = 'physics' | 'chemistry' | 'mathematics'

export interface Option<Id extends string> {
  id: Id
  name: string
  blurb: string
  icon: LucideIcon
  /** Hex accent used for the icon, border and selected tint */
  accent: string
}

export const EXAMS: Option<ExamId>[] = [
  { id: 'main', name: 'JEE Main', blurb: 'Speed and accuracy across multiple-choice and numerical questions.', icon: Zap, accent: '#397BFF' },
  { id: 'advanced', name: 'JEE Advanced', blurb: 'Deeper multi-concept problems that test how you reason.', icon: Gem, accent: '#8065FF' },
]

export const SUBJECTS: Option<SubjectId>[] = [
  { id: 'physics', name: 'Physics', blurb: 'Mechanics, electrodynamics, optics and modern physics', icon: Atom, accent: '#397BFF' },
  { id: 'chemistry', name: 'Chemistry', blurb: 'Physical, organic and inorganic chemistry', icon: FlaskConical, accent: '#35C9B0' },
  { id: 'mathematics', name: 'Mathematics', blurb: 'Algebra, calculus, coordinate geometry and vectors', icon: Sigma, accent: '#A48BFF' },
]
