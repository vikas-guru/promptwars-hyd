import { describe, it, expect, beforeEach } from 'vitest'
import {
  STORAGE_KEY,
  loadFavorites,
  saveFavorite,
  removeFavorite,
  isFavorite,
  clearFavorites,
  newFavoriteId,
} from './favorites.js'

const samplePlan = () => ({
  id: 'fav_test_1',
  day: 'busy WFH day',
  diet: 'Vegetarian',
  budget: 500,
  people: 2,
  meals: { breakfast: 'Oats', lunch: 'Dal rice', dinner: 'Khichdi' },
  grocery: [{ item: 'Oats', quantity: '200g', estCost: 40 }],
  substitutions: [{ ingredient: 'ghee', swap: 'oil', reason: 'cheaper' }],
  estimatedTotal: 420,
  budgetFeasible: true,
  budgetNote: 'Comfortably within budget.',
})

describe('favorites', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns an empty array when nothing is saved', () => {
    expect(loadFavorites()).toEqual([])
  })

  it('saves a plan and reports it as a favorite', () => {
    const plan = samplePlan()
    const list = saveFavorite(plan)
    expect(list).toHaveLength(1)
    expect(list[0].id).toBe('fav_test_1')
    expect(list[0].savedAt).toEqual(expect.any(Number))
    expect(isFavorite('fav_test_1')).toBe(true)
    expect(isFavorite('missing')).toBe(false)
    // The saved record preserves the full plan for re-display.
    expect(list[0].meals.dinner).toBe('Khichdi')
    expect(list[0].grocery).toHaveLength(1)
  })

  it('does not create duplicates for the same id', () => {
    saveFavorite(samplePlan())
    const list = saveFavorite(samplePlan())
    expect(list).toHaveLength(1)
  })

  it('generates an id when the plan has none', () => {
    const list = saveFavorite({ ...samplePlan(), id: undefined })
    expect(list).toHaveLength(1)
    expect(typeof list[0].id).toBe('string')
    expect(list[0].id.length).toBeGreaterThan(0)
  })

  it('prepends newest favorites first', () => {
    saveFavorite({ ...samplePlan(), id: 'a' })
    const list = saveFavorite({ ...samplePlan(), id: 'b' })
    expect(list.map((f) => f.id)).toEqual(['b', 'a'])
  })

  it('removes a favorite by id', () => {
    saveFavorite({ ...samplePlan(), id: 'a' })
    saveFavorite({ ...samplePlan(), id: 'b' })
    const list = removeFavorite('a')
    expect(list.map((f) => f.id)).toEqual(['b'])
    expect(isFavorite('a')).toBe(false)
  })

  it('clears all favorites', () => {
    saveFavorite(samplePlan())
    expect(clearFavorites()).toEqual([])
    expect(loadFavorites()).toEqual([])
  })

  it('ignores non-object input', () => {
    expect(saveFavorite(null)).toEqual([])
    expect(saveFavorite('nope')).toEqual([])
  })

  it('recovers from corrupt storage', () => {
    localStorage.setItem(STORAGE_KEY, '{not valid json')
    expect(loadFavorites()).toEqual([])
  })

  it('generates unique ids', () => {
    expect(newFavoriteId()).not.toBe(newFavoriteId())
  })
})
