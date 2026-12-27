import { ArrowRight, BookOpen, RotateCcw, Timer } from 'lucide-react'
import { ButtonLink } from '../components/ButtonLink'
import { GlassCard } from '../components/GlassCard'
import { LogoMark, Wordmark } from '../components/Logo'
import { ProgressBar, ProgressRing } from '../components/Progress'
import { AdMobBanner } from '../components/AdMob'
import { PYQ_QUESTIONS, PYQ_DUPLICATE_COUNT, getPyqStats } from '../data/pyq/index'
import { EXAMS, SUBJECTS } from '../data/catalog'

const ENTRIES = [
  { title: 'Chapter-wise PYQs', note: 'Arrives in Step 3', icon: BookOpen, href: '#/practice' },
  { title: 'Timed practice', note: 'Arrives in Steps 4–5', icon: Timer, href: '#/practice' },
  { title: 'Mistake book', note: 'Arrives in Step 7', icon: RotateCcw, href: '#/revision' },
]

export function Home() {
  const stats = getPyqStats(PYQ_QUESTIONS)

  return (
    <div className="space-y-6">
      {/* AdMob Banner at top (hidden on lg+) */}
      <AdMobBanner adUnitKey="home" testMode={false} />
      <header className="flex items-center gap-3 lg:hidden">
        <LogoMark />
        <Wordmark />
      </header>

      <section className="grid gap-4 md:grid-cols-5">
        <GlassCard className="flex flex-col justify-center gap-4 md:col-span-3">
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
            Be Unique.<br />
            <span className="bg-gradient-to-r from-electric to-violet bg-clip-text text-transparent">Be Unstoppable.</span>
          </h1>
          <p className="text-sm text-muted">Your home for JEE previous-year question practice.</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="#/practice">Explore practice <ArrowRight className="size-4" aria-hidden /></ButtonLink>
            <ButtonLink href="#/insights" variant="ghost">View insights</ButtonLink>
          </div>
        </GlassCard>

        <GlassCard className="md:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-semibold">Daily goal</h2>
          </div>
          <div className="flex items-center gap-5">
            <ProgressRing
              done={stats.total}
              goal={stats.total || 1}
              color="#35C9B0"
            />
            <p className="text-sm text-muted opacity-70">
              {stats.total} questions available — {stats.verifiedCount} verified
              {PYQ_DUPLICATE_COUNT > 0 && ` — ${PYQ_DUPLICATE_COUNT} duplicates merged`}
            </p>
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              { label: 'Total Questions', value: `${stats.total}` },
              { label: 'Verified', value: `${stats.verifiedCount}` },
              { label: 'Coverage', value: `${Object.keys(stats.byExam).length}` },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-navy/60 py-2">
                <dt className="text-[11px] text-muted">{s.label}</dt>
                <dd className="text-sm font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>
        </GlassCard>
      </section>

      <section aria-labelledby="subjects">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="subjects" className="text-lg font-semibold">Subjects</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {SUBJECTS.map(({ id, name, blurb, icon: Icon }) => {
            const subjectCount = stats.bySubject[name] ?? 0
            const totalForSubject = stats.total > 0 ? stats.total : 1
            const pct = Math.min(100, Math.round((subjectCount / totalForSubject) * 100))
            return (
              <a key={name} href="#/practice" className="glass block p-5 transition hover:-translate-y-0.5 active:scale-[0.98]">
                <Icon className="mb-3 size-7 text-electric" aria-hidden />
                <h3 className="font-semibold">{name}</h3>
                <p className="mt-1 mb-4 text-sm text-muted">{blurb}</p>
                <ProgressBar
                  value={pct}
                  label={`${name} progress`}
                />
                <p className="mt-2 text-xs text-muted opacity-70">
                  {subjectCount} questions available ({pct}%)
                </p>
              </a>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="exams">
        <h2 id="exams" className="mb-3 text-lg font-semibold">Target exam</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {EXAMS.map((e) => (
            <a key={e.id} href="#/practice" className="glass block p-5 transition active:scale-[0.98]">
              <h3 className="font-semibold">{e.name}</h3>
              <p className="mt-1 text-sm text-muted">{e.blurb}</p>
              <p className="mt-3 text-xs text-violet">Choose in Practice</p>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="start">
        <h2 id="start" className="mb-3 text-lg font-semibold">Practice entry points</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {ENTRIES.map(({ title, note, icon: Icon, href }) => (
            <a key={title} href={href} className="glass flex items-center gap-4 p-4 transition active:scale-[0.98]">
              <Icon className="size-6 shrink-0 text-violet" aria-hidden />
              <span className="grow">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-muted">{note}</span>
              </span>
              <ArrowRight className="size-4 text-muted" aria-hidden />
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
