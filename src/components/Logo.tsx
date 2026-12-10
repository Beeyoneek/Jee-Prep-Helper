import { useId } from 'react'

const MARK = 'M18 13c0-3 2.4-5 5.500-5H35c9.500 0 16 5 16 12.500 0 4.200-2 7.500-5.500 9.500 5.500 2 8.500 6.300 8.500 11.500C54 50.500 46.500 56 36 56H22c-6 0-10-3.600-10-8.500 0-4.200 2.800-6.500 4.500-9.500 1.300-2.400 1.500-5 1.500-9Z M29 18c-1.700 0-2.500 1-2.500 2.800v3.700c0 1.700 1 2.500 2.700 2.500H35c3.300 0 5.500-1.800 5.500-4.500S38.300 18 35 18Z M28 36c-2 0-3 1.200-3 3.200v4.300c0 1.700 1.200 2.700 3 2.700h8c4 0 6.500-2 6.500-5.100S40 36 36 36Z'

export function LogoMark({ size = 40 }: { size?: number }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="BEEYONEEK logo">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#397BFF" />
          <stop offset="1" stopColor="#8065FF" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#101B35" />
      <path fill={`url(#${id})`} fillRule="evenodd" d={MARK} />
      <path d="M23 13.5c3-1.5 9-1.5 13-.8" stroke="#F4F6FF" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function Wordmark({ tagline = true }: { tagline?: boolean }) {
  return (
    <div>
      <div className="text-lg font-extrabold tracking-[0.18em]">BEEYONEEK</div>
      {tagline && <div className="text-[11px] text-muted">Be Unique. Be Unstoppable.</div>}
    </div>
  )
}
