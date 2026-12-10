/** DEMONSTRATION VALUES ONLY. Nothing here is real user progress. Replace in Step 6. */
import type { SubjectId } from './catalog'

export const DEMO_PROGRESS: Record<SubjectId, number> = { physics: 42, chemistry: 58, mathematics: 35 }

export const DEMO_TODAY = { solved: 18, goal: 30 }
export const DEMO_STATS = [
  { label: 'Accuracy', value: '72%' },
  { label: 'Avg. time', value: '2m 10s' },
  { label: 'Streak', value: '5 days' },
]
