import { describe, it, expect } from 'vitest'
import { validateInput, buildPrompt, sumGrocery, computeBudget, DIETS } from './mealPlan.js'

describe('validateInput', () => {
  it('trims the day and coerces numeric fields', () => {
    const out = validateInput({
      day: '  busy WFH day  ',
      diet: 'Vegetarian',
      budget: '500',
      people: '2',
    })
    expect(out).toEqual({ day: 'busy WFH day', diet: 'Vegetarian', budget: 500, people: 2 })
  })

  it('rejects an empty day', () => {
    expect(() => validateInput({ day: '   ', budget: 500 })).toThrow(/describe your day/i)
  })

  it('rejects a non-positive or non-numeric budget', () => {
    expect(() => validateInput({ day: 'x', budget: 0 })).toThrow(/budget/i)
    expect(() => validateInput({ day: 'x', budget: 'free' })).toThrow(/budget/i)
  })

  it('defaults people to at least 1 and diet to Any', () => {
    const out = validateInput({ day: 'x', budget: 100, people: 0, diet: 'Martian' })
    expect(out.people).toBe(1)
    expect(out.diet).toBe('Any')
    expect(DIETS).toContain(out.diet)
  })
})

describe('buildPrompt', () => {
  it('includes the day, diet and budget', () => {
    const p = buildPrompt({ day: 'gym then office', diet: 'Vegan', budget: 350, people: 1 })
    expect(p).toContain('gym then office')
    expect(p).toContain('Vegan')
    expect(p).toContain('350')
  })
})

describe('sumGrocery', () => {
  it('sums estimated costs and tolerates missing values', () => {
    expect(sumGrocery([{ estCost: 40 }, { estCost: 60 }, {}])).toBe(100)
    expect(sumGrocery()).toBe(0)
  })
})

describe('computeBudget', () => {
  it('flags feasible when total is within budget', () => {
    expect(computeBudget(450, 500)).toEqual({ feasible: true, overBy: 0 })
  })

  it('reports the overage when over budget', () => {
    expect(computeBudget(560, 500)).toEqual({ feasible: false, overBy: 60 })
  })
})
