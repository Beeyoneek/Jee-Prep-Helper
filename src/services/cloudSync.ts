/**
 * Cloud sync service — mirrors local progress (question states + profile)
 * to Firestore under users/{uid}/.
 *
 * Data shape in Firestore:
 *   users/{uid}                      — profile doc (displayName, email, streak, stats)
 *   users/{uid}/questionStates/{qid} — per-question state (bookmark, revision, lastAttempt)
 *
 * Everything degrades to no-op when Firebase isn't configured.
 */
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth'
import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore'
import { isCloudConfigured as _cloudConfigured, getFirebase } from './firebase'

const isCloudConfigured = _cloudConfigured
export { isCloudConfigured }
export { pushProfileToCloud }
import type { UserQuestionState } from '../types/questionBank'

const PROFILE_KEY = 'beeyoneek.user.v1'
const STATES_KEY = 'beeyoneek.questionState.v1'

export interface SyncStatus {
  configured: boolean
  signedIn: boolean
  syncing: boolean
  lastSyncedAt: string | null
  error: string | null
}

type Listener = (status: SyncStatus) => void

let status: SyncStatus = {
  configured: isCloudConfigured,
  signedIn: false,
  syncing: false,
  lastSyncedAt: null,
  error: null,
}

const listeners = new Set<Listener>()

function setStatus(patch: Partial<SyncStatus>) {
  status = { ...status, ...patch }
  listeners.forEach((l) => l(status))
}

export function subscribeSync(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getSyncStatus(): SyncStatus {
  return status
}

function auth() {
  return getFirebase().auth!
}

function db() {
  return getFirebase().db!
}

let currentUser: User | null = null

/** Start listening to Firebase auth. Call once at app start. */
export function initCloudSync(): () => void {
  if (!isCloudConfigured) return () => {}
  const unsub = onAuthStateChanged(auth(), (user) => {
    currentUser = user
    setStatus({ signedIn: Boolean(user) })
    if (user) {
      // Fire-and-forget initial pull
      void pullFromCloud()
    }
  })
  return unsub
}

export async function cloudSignUp(email: string, password: string, displayName: string): Promise<string | null> {
  if (!isCloudConfigured) return 'Cloud not configured'
  try {
    const cred = await createUserWithEmailAndPassword(auth(), email, password)
    if (displayName) await updateProfile(cred.user, { displayName })
    await pushProfileToCloud({ displayName, email })
    return null
  } catch (e) {
    return e instanceof Error ? e.message.replace('Firebase: ', '') : 'Sign-up failed'
  }
}

export async function cloudSignIn(email: string, password: string): Promise<string | null> {
  if (!isCloudConfigured) return 'Cloud not configured'
  try {
    await signInWithEmailAndPassword(auth(), email, password)
    return null
  } catch (e) {
    return e instanceof Error ? e.message.replace('Firebase: ', '') : 'Sign-in failed'
  }
}

export async function cloudSignOut(): Promise<void> {
  if (!isCloudConfigured) return
  await signOut(auth())
  currentUser = null
  setStatus({ signedIn: false, lastSyncedAt: null })
}

async function pushProfileToCloud(profile: Record<string, unknown>) {
  if (!isCloudConfigured || !currentUser) return
  setStatus({ syncing: true })
  try {
    await setDoc(doc(db(), 'users', currentUser.uid), profile, { merge: true })
    setStatus({ syncing: false, lastSyncedAt: new Date().toISOString(), error: null })
  } catch (e) {
    setStatus({ syncing: false, error: e instanceof Error ? e.message : 'Sync failed' })
  }
}

export async function pushStatesToCloud(states: Record<string, UserQuestionState>) {
  if (!isCloudConfigured || !currentUser) return
  setStatus({ syncing: true })
  try {
    const entries = Object.entries(states)
    // Batch in chunks of 400 (Firestore batch limit is 500 ops)
    for (let i = 0; i < entries.length; i += 400) {
      const batch = writeBatch(db())
      for (const [qid, state] of entries.slice(i, i + 400)) {
        batch.set(doc(db(), 'users', currentUser.uid, 'questionStates', qid), state)
      }
      await batch.commit()
    }
    setStatus({ syncing: false, lastSyncedAt: new Date().toISOString(), error: null })
  } catch (e) {
    setStatus({ syncing: false, error: e instanceof Error ? e.message : 'Sync failed' })
  }
}

export async function pullFromCloud(): Promise<{ profile: Record<string, unknown> | null; states: Record<string, UserQuestionState> | null }> {
  if (!isCloudConfigured || !currentUser) return { profile: null, states: null }
  setStatus({ syncing: true })
  try {
    const profileSnap = await getDoc(doc(db(), 'users', currentUser.uid))
    const profile = profileSnap.exists() ? profileSnap.data() : null

    const statesSnap = await getDocs(collection(db(), 'users', currentUser.uid, 'questionStates'))
    const states: Record<string, UserQuestionState> = {}
    statesSnap.forEach((d) => {
      states[d.id] = d.data() as UserQuestionState
    })

    setStatus({ syncing: false, lastSyncedAt: new Date().toISOString(), error: null })
    return { profile, states: Object.keys(states).length > 0 ? states : null }
  } catch (e) {
    setStatus({ syncing: false, error: e instanceof Error ? e.message : 'Pull failed' })
    return { profile: null, states: null }
  }
}

/** Merge cloud states into local (cloud wins on newer lastAttempt; local bookmarks kept). */
export function mergeStates(local: Record<string, UserQuestionState>, cloud: Record<string, UserQuestionState>): Record<string, UserQuestionState> {
  const merged: Record<string, UserQuestionState> = { ...local }
  for (const [qid, cState] of Object.entries(cloud)) {
    const lState = local[qid]
    if (!lState) {
      merged[qid] = cState
      continue
    }
    const lTime = lState.lastAttempt?.attemptedAt ?? ''
    const cTime = cState.lastAttempt?.attemptedAt ?? ''
    merged[qid] = cTime > lTime ? cState : lState
  }
  return merged
}

/** Delete a user's cloud data (account data removal). */
export async function deleteCloudData(): Promise<void> {
  if (!isCloudConfigured || !currentUser) return
  const statesSnap = await getDocs(collection(db(), 'users', currentUser.uid, 'questionStates'))
  const batch = writeBatch(db())
  statesSnap.forEach((d) => batch.delete(d.ref))
  await batch.commit()
  await deleteDoc(doc(db(), 'users', currentUser.uid))
}

/** Convenience: read local stores for sync helpers. */
export function readLocalStates(): Record<string, UserQuestionState> {
  try {
    return JSON.parse(localStorage.getItem(STATES_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function readLocalProfile(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
