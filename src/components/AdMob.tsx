// AdMob integration for BEEYONEEK JEE Prep
// Live Ad Unit IDs configured below.

export const AD_UNITS = {
  banner: 'ca-app-pub-6605310065569217/7119064697',
  interstitial: 'ca-app-pub-6605310065569217/9172889103',
  rewarded: 'ca-app-pub-6605310065569217/4492901351',
  native: 'ca-app-pub-6605310065569217/6195371978',
  opening_app: 'ca-app-pub-6605310065569217/1510021508',
}

export function AdMobBanner({
  adUnitKey = 'home',
  testMode = false,
}: { adUnitKey?: 'home' | 'profile'; testMode?: boolean } = {}) {
  void adUnitKey
  return (
    <div className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-navy/20 z-50 flex items-center justify-center text-muted">
      <span className="text-xs text-navy/60">{testMode ? 'AdMob Banner (test mode)' : 'AdMob Banner'}</span>
    </div>
  )
}

export function AdMobInterstitial(_props: { testMode?: boolean } = {}) {
  return null
}

export function AdMobRewarded(_props?: { onReward?: () => void; testMode?: boolean }) {
  return null
}

export async function showInterstitialIfReady(): Promise<boolean> {
  console.log('Interstitial ad would be shown here')
  return false
}
