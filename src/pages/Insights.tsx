import { ButtonLink } from '../components/ButtonLink'
import { GlassCard } from '../components/GlassCard'
import { BarChart3 } from '../components/Logo'
import { EXAMS, SUBJECTS } from '../data/catalog'
import { PYQ_QUESTIONS, getPyqStats } from '../data/pyq'

export function Insights() {
  const stats = getPyqStats(PYQ_QUESTIONS)

  return (
    <GlassCard className="p-8">
      <h1 className="text-2xl font-bold mb-6">Insights</h1>

      {/* Exam distribution */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">Exam Distribution</h2>
        <dl className="grid grid-cols-2 gap-2 text-center">
          {Object.entries(stats.byExam).map(([exam, count]) => (
            <div key={exam} className="rounded-2xl bg-navy/60 py-3">
              <dt className="text-[11px] text-muted">{exam}</dt>
              <dd className="text-sm font-semibold">{count}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Subject progress */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold mb-3">Subject Progress</h2>
        <dl className="grid grid-cols-3 gap-2 text-center">
          {SUBJECTS.map(({ id, name }) => (
            <div key={id} className="rounded-2xl bg-navy/60 py-3">
              <dt className="text-[11px] text-muted">{name}</dt>
              <dd className="text-sm font-semibold">{stats.bySubject[name] ?? 0}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Verification status */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold mb-3">Verification Status</h2>
        <dl className="grid grid-cols-3 gap-2 text-center">
          {['verified_official', 'verified_coaching', 'unverified'].map(
            (status) => (
              <div
                key={status}
                className="rounded-2xl bg-navy/60 py-3"
              >
                <dt className="text-[11px] text-muted">{status}</dt>
                <dd className="text-sm font-semibold">{stats.byVerification[status] ?? 0}</dd>
              </div>
            )
          )}
        </dl>
      </div>

      <ButtonLink href="#/home">Back to Home</ButtonLink>
    </GlassCard>
  )
}