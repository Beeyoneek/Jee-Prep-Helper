export type LibraryKind = 'pyq' | 'personal';

export type ExamName = 'JEE Main' | 'JEE Advanced' | 'AIEEE' | 'Personal';

export type SubjectName = 'Physics' | 'Chemistry' | 'Mathematics';

export type QuestionType =
  | 'single_mcq'
  | 'multi_mcq'
  | 'numerical'
  | 'integer'
  | 'assertion_reason'
  | 'matrix_match'
  | 'comprehension';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Unrated';

export type VerificationStatus =
  | 'verified_official'
  | 'verified_coaching'
  | 'unverified'
  | 'conflict'
  | 'bonus_dropped';

export type RevisionStatus = 'none' | 'to_revise' | 'mastered' | 'needs_review';

export interface QuestionOption {
  key: string; // 'A' | 'B' | 'C' | 'D'
  text: string;
}

export interface MarkingScheme {
  correct: number;
  incorrect: number;
  partial?: string; // e.g. '+1 per correct option if no wrong option'
}

export interface QuestionDiagram {
  id: string;
  caption: string;
  dataUrl?: string; // base64 or relative asset path
  hasDiagramInSource: boolean;
}

export interface UnifiedQuestion {
  id: string;
  library: LibraryKind;
  // Exam & Paper metadata
  exam: ExamName;
  year: number | null;
  date?: string; // ISO YYYY-MM-DD or readable date
  session?: string; // e.g. 'Session 1 (Jan)', 'Session 2 (Apr)', 'Offline'
  shift?: string; // e.g. 'Shift 1', 'Shift 2'
  paper?: string; // e.g. 'Paper 1', 'Paper 2'
  // Classification
  subject: SubjectName;
  chapter: string;
  topic: string;
  difficulty: DifficultyLevel;
  // Content
  questionNumber: number | string;
  questionType: QuestionType;
  questionText: string;
  options: QuestionOption[];
  correctAnswer: string | string[] | null; // null if unverified/missing
  answerRange?: string; // e.g. '[0.7, 0.8]' for numerical
  solution?: string;
  diagrams?: QuestionDiagram[];
  markingScheme: MarkingScheme;
  // Provenance & Verification
  sourceName: string;
  sourceUrl: string;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  duplicateGroupId?: string;
  // Personal Library specific
  collectionName?: string;
  pdfFileName?: string;
  pdfPage?: number;
  createdAt?: string;
}

export interface UserQuestionState {
  bookmarked: boolean;
  revisionStatus: RevisionStatus;
  notes?: string;
  // Future practice engine hooks (Step 4-6)
  lastAttempt?: {
    selectedAnswer?: string | string[];
    isCorrect?: boolean;
    timeSpentSec?: number;
    attemptedAt: string;
  };
}

export interface PersonalCollection {
  id: string;
  name: string;
  subject?: SubjectName;
  description?: string;
  pdfFileName?: string;
  createdAt: string;
}
