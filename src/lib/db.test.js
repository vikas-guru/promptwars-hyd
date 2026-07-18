import { describe, it, expect } from 'vitest'
import { normalizeEntry, rankEntries, MAX_NAME_LENGTH } from './db.js'

describe('normalizeEntry', () => {
  it('trims the name and coerces a numeric score', () => {
    expect(normalizeEntry({ name: '  Asha  ', score: '42' })).toEqual({ name: 'Asha', score: 42 })
  })

  it('rejects an empty or whitespace-only name', () => {
    expect(() => normalizeEntry({ name: '   ', score: 1 })).toThrow(/name is required/)
    expect(() => normalizeEntry({ score: 1 })).toThrow(/name is required/)
  })

  it('rejects a name longer than the limit', () => {
    const long = 'x'.repeat(MAX_NAME_LENGTH + 1)
    expect(() => normalizeEntry({ name: long, score: 1 })).toThrow(/<= 40/)
  })

  it('rejects non-finite scores', () => {
    expect(() => normalizeEntry({ name: 'A', score: 'not-a-number' })).toThrow(/finite number/)
    expect(() => normalizeEntry({ name: 'A', score: Infinity })).toThrow(/finite number/)
  })

  it('accepts a name exactly at the length limit', () => {
    const exact = 'y'.repeat(MAX_NAME_LENGTH)
    expect(normalizeEntry({ name: exact, score: 0 }).name).toBe(exact)
  })
})

describe('rankEntries', () => {
  it('orders by score descending and assigns 1-based ranks', () => {
    const ranked = rankEntries([
      { name: 'Low', score: 10 },
      { name: 'High', score: 30 },
      { name: 'Mid', score: 20 },
    ])
    expect(ranked.map((e) => [e.name, e.rank])).toEqual([
      ['High', 1],
      ['Mid', 2],
      ['Low', 3],
    ])
  })

  it('breaks ties by earlier createdAt', () => {
    const ranked = rankEntries([
      { name: 'Later', score: 50, createdAt: 2000 },
      { name: 'Earlier', score: 50, createdAt: 1000 },
    ])
    expect(ranked.map((e) => e.name)).toEqual(['Earlier', 'Later'])
  })

  it('supports Firestore Timestamp-like createdAt (toMillis)', () => {
    const ts = (ms) => ({ toMillis: () => ms })
    const ranked = rankEntries([
      { name: 'B', score: 5, createdAt: ts(200) },
      { name: 'A', score: 5, createdAt: ts(100) },
    ])
    expect(ranked.map((e) => e.name)).toEqual(['A', 'B'])
  })

  it('does not mutate the input array', () => {
    const input = [
      { name: 'A', score: 1 },
      { name: 'B', score: 2 },
    ]
    const snapshot = JSON.parse(JSON.stringify(input))
    rankEntries(input)
    expect(input).toEqual(snapshot)
  })

  it('returns an empty array for no entries', () => {
    expect(rankEntries()).toEqual([])
    expect(rankEntries([])).toEqual([])
  })
})
