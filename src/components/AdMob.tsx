// AdMob integration for BEEYONEEK JEE Prep
// Uses @react-native-firebase/admob v11.5.0
// AdMob App ID: ca-app-pub-6605310065569217~1397838261

// YOUR LIVE AD UNIT IDs (replace placeholders)
const AD_UNITS = {
  // Banner ad unit - used on Home page top and Profile page bottom
  banner: 'ca-app-pub-6605310065569217/7119064697',

  // Interstitial ad unit - between practice sets
  interstitial: 'ca-app-pub-6605310065569217/9172889103',

  // Rewarded ad unit - for hints / extra attempts
  rewarded: 'ca-app-pub-6605310065569217/4492901351',

  // Additional ad units
  native: 'ca-app-pub-6605310065569217/6195371978',
  opening_app: 'ca-app-pub-6605310065569217/1510021508',
}

/**
 * AdMobBanner - Fixed banner ad at top or bottom of page
 * Renders a placeholder div - replace with actual AdMob component in production
 *
 * @param adUnitKey - 'home' for Home page, 'profile' for Profile page
 * @param testMode - If true, shows banner with test indicators
 */
export function AdMobBanner({
  adUnitKey = 'home',
  testMode = false,
}: { adUnitKey?: 'home' | 'profile'; testMode?: boolean } = {}) {
  const adUnitId = AD_UNITS.banner

  return (
    <div
      className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-navy/20 z-50 flex items-center justify-center text-muted"
      style={{
        // AdMob banner will be rendered in native layer
        // This placeholder shows where the banner goes
      }}
    >
      {testMode && (
        <span className="text-xs text-navy/60">AdMob Banner (test mode)</span>
      )}
      {!testMode && (
        <span className="text-xs text-navy/60">AdMob Banner</span>
      )}
    </div>
  )
}

/**
 * AdMobInterstitial - Full-screen ad between practice sessions
 * Shows at natural breaks (after completing practice sets)
 *
 * @param testMode - If true, uses test ad unit
 */
export function AdMobInterstitial({
  testMode = false,
}: { testMode?: boolean } = {}) {
  const adUnitId = AD_UNITS.interstitial

  // In a real implementation, this would load and show an interstitial ad
  // at natural break points in the app flow

  return null
}

/**
 * AdMobRewarded - User-initiated rewarded video ad
 * User watches ad to get hints or extra attempts
 *
 * @param onReward - Callback when user earns the reward
 * @param testMode - If true, uses test ad unit
 */
export function AdMobRewarded({
  onReward,
  testMode = false,
}: { onReward: () => void; testMode?: boolean } = {}) {
  const adUnitId = AD_UNITS.rewarded

  // In a real implementation, this would load and show a rewarded ad
  // when user requests a hint or extra attempt

  return null
}

/**
 * showInterstitialIfReady - Show interstitial ad if loaded
 * Call this at natural break points (after practice sets)
 *
 * @returns Promise resolving to true if ad was shown
 */
export async function showInterstitialIfReady(): Promise<boolean> {
  // Placeholder - in production, load and show interstitial ad
  console.log('Interstitial ad would be shown here')
  return false
}

/**
 * showRewardedAdWithReward - Show rewarded ad and handle reward
 * Call when user requests hint or extra attempt
 *
 * @param onReward - Callback when user earns the reward
 * @returns Promise resolving to true if ad was shown
 */
export async function showRewardedAdWithReward(
  onReward: () => void,
): Promise<boolean> {
  // Placeholder - in production, load and show rewarded ad
  console.log('Rewarded ad would be shown, then calling onReward')
  onReward()
  return true
}