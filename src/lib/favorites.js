// Pure, framework-free persistence for saved ("favorite") cooking plans.
// Stored in the browser via localStorage so favorites survive reloads
// without any backend. Firebase is intentionally NOT used here.

export const STORAGE_KEY = 'cooking:favorites'

function storage() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    // Accessing localStorage can throw (e.g. blocked cookies); degrade gracefully.
    return null
  }
}

/** Generate a stable, unique id for a saved plan. */
export function newFavoriteId() {
  return `fav_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

/** Read all saved favorites (newest first). Always returns an array. */
export function loadFavorites() {
  const s = storage()
  if (!s) return []
  try {
    const parsed = JSON.parse(s.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeFavorites(list) {
  const s = storage()
  if (!s) return
  try {
    s.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Ignore quota or serialization failures — the UI stays usable.
  }
}

/** True when a plan with this id is already saved. */
export function isFavorite(id) {
  if (!id) return false
  return loadFavorites().some((f) => f.id === id)
}

/**
 * Persist a plan as a favorite. The plan should carry an `id`; one is
 * generated if missing. Saving is idempotent (no duplicate ids).
 * Returns the updated list (newest first).
 */
export function saveFavorite(plan) {
  if (!plan || typeof plan !== 'object') return loadFavorites()
  const list = loadFavorites()
  const id = plan.id || newFavoriteId()
  if (list.some((f) => f.id === id)) return list
  const record = { ...plan, id, savedAt: Date.now() }
  const next = [record, ...list]
  writeFavorites(next)
  return next
}

/** Remove a favorite by id. Returns the updated list. */
export function removeFavorite(id) {
  const next = loadFavorites().filter((f) => f.id !== id)
  writeFavorites(next)
  return next
}

/** Remove every favorite. Returns an empty list. */
export function clearFavorites() {
  writeFavorites([])
  return []
}
