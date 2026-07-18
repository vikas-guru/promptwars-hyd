// Leaderboard data layer — real Firestore reads/writes (emulator locally,
// cloud when deployed). No mock data: `rankEntries` is pure domain logic and
// the persistence calls hit an actual database.
//
// Firestore collection `leaderboard`, one doc per submission:
//   { name: string, score: number, createdAt: Timestamp }
import { db, isFirebaseConfigured, useEmulator } from './firebase.js'
import {
  collection,
  addDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  limit as fbLimit,
  serverTimestamp,
} from 'firebase/firestore'

export const LEADERBOARD = 'leaderboard'
export const MAX_NAME_LENGTH = 40

/** True when a real database (emulator or cloud) is reachable. */
export const isDbReady = isFirebaseConfigured || useEmulator

/**
 * Validate + normalize a raw submission. Throws on invalid input so bad data
 * never reaches the database (Security: no unbounded / malformed writes).
 * @returns {{ name: string, score: number }}
 */
export function normalizeEntry(raw) {
  const name = String(raw?.name ?? '').trim()
  if (!name) throw new Error('name is required')
  if (name.length > MAX_NAME_LENGTH) throw new Error(`name must be <= ${MAX_NAME_LENGTH} chars`)

  const score = Number(raw?.score)
  if (!Number.isFinite(score)) throw new Error('score must be a finite number')

  return { name, score }
}

/**
 * Pure ranking: sort entries by score (desc, ties broken by earlier createdAt)
 * and assign a 1-based rank. No I/O — fully unit-testable.
 * @param {Array<{name:string, score:number, createdAt?:any}>} entries
 * @returns {Array<{name:string, score:number, rank:number}>}
 */
export function rankEntries(entries = []) {
  const toMillis = (c) =>
    c == null ? Infinity : typeof c?.toMillis === 'function' ? c.toMillis() : Number(c) || Infinity

  return [...entries]
    .sort((a, b) => b.score - a.score || toMillis(a.createdAt) - toMillis(b.createdAt))
    .map((entry, i) => ({ ...entry, rank: i + 1 }))
}

function ensureDb() {
  if (!db)
    throw new Error(
      'Database not available — set Firebase keys or run the emulator (npm run emulator).',
    )
}

/** Persist one score. Returns the new document id. */
export async function submitScore(raw) {
  ensureDb()
  const entry = normalizeEntry(raw)
  const ref = await addDoc(collection(db, LEADERBOARD), { ...entry, createdAt: serverTimestamp() })
  return ref.id
}

/** Fetch the top `max` ranked entries once. */
export async function fetchLeaderboard(max = 10) {
  ensureDb()
  const q = query(collection(db, LEADERBOARD), orderBy('score', 'desc'), fbLimit(max))
  const snap = await getDocs(q)
  return rankEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
}

/**
 * Subscribe to live leaderboard updates. Calls `cb(rankedEntries)` on change.
 * @returns unsubscribe function
 */
export function subscribeLeaderboard(cb, max = 10) {
  ensureDb()
  const q = query(collection(db, LEADERBOARD), orderBy('score', 'desc'), fbLimit(max))
  return onSnapshot(q, (snap) => cb(rankEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() })))))
}
