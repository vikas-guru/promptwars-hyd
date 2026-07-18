// Warm-up domain logic: AI cooking to-do list.
// A single structured Gemini call turns a description of the user's day into a
// Breakfast/Lunch/Dinner plan, grocery list, substitutions and a budget check.
import { askJson } from './gemini.js'

// Gemini responseSchema (uppercase Type strings per @google/genai).
export const MEAL_PLAN_SCHEMA = {
  type: 'OBJECT',
  properties: {
    meals: {
      type: 'OBJECT',
      properties: {
        breakfast: { type: 'STRING' },
        lunch: { type: 'STRING' },
        dinner: { type: 'STRING' },
      },
      required: ['breakfast', 'lunch', 'dinner'],
    },
    grocery: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          item: { type: 'STRING' },
          quantity: { type: 'STRING' },
          estCost: { type: 'NUMBER' },
        },
        required: ['item', 'quantity', 'estCost'],
      },
    },
    substitutions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          ingredient: { type: 'STRING' },
          swap: { type: 'STRING' },
          reason: { type: 'STRING' },
        },
        required: ['ingredient', 'swap'],
      },
    },
    estimatedTotal: { type: 'NUMBER' },
    budgetFeasible: { type: 'BOOLEAN' },
    budgetNote: { type: 'STRING' },
  },
  required: ['meals', 'grocery', 'substitutions', 'estimatedTotal', 'budgetFeasible'],
}

export const DIETS = ['Any', 'Vegetarian', 'Vegan', 'Non-vegetarian', 'Jain']

/**
 * Validate + normalize the planner form. Throws on bad input (Security: no
 * empty/negative values reach the model or UI).
 * @returns {{ day: string, diet: string, budget: number, people: number }}
 */
export function validateInput(raw) {
  const day = String(raw?.day ?? '').trim()
  if (!day) throw new Error('Describe your day so we can plan meals for it.')

  const budget = Number(raw?.budget)
  if (!Number.isFinite(budget) || budget <= 0) throw new Error('Enter a budget greater than 0.')

  const people = Math.max(1, Math.round(Number(raw?.people) || 1))
  const diet = DIETS.includes(raw?.diet) ? raw.diet : 'Any'

  return { day, diet, budget, people }
}

/** Build the Gemini prompt from validated input. */
export function buildPrompt(input) {
  const { day, diet, budget, people } = input
  return [
    'You are a practical Indian home-cooking assistant. Plan one full day of meals.',
    `The user's day: ${day}`,
    `Dietary preference: ${diet}`,
    `Total food budget: INR ${budget} for the day`,
    `Cooking for: ${people} person(s)`,
    'Produce a realistic Breakfast, Lunch and Dinner matched to their day and energy needs;',
    'a consolidated grocery list with quantity and estimated INR cost per item;',
    'a few smart ingredient substitutions (cheaper or diet-appropriate);',
    'the estimated total cost; and whether it fits the budget with a short note.',
    'Use realistic current Indian home-kitchen prices.',
  ].join('\n')
}

/** Sum estimated grocery cost (pure, tolerant of missing values). */
export function sumGrocery(grocery = []) {
  return grocery.reduce((total, g) => total + (Number(g?.estCost) || 0), 0)
}

/**
 * Compare an estimated total against the budget (client-side cross-check of the
 * model's own budgetFeasible flag). Pure + testable.
 * @returns {{ feasible: boolean, overBy: number }}
 */
export function computeBudget(estimatedTotal, budget) {
  const total = Number(estimatedTotal) || 0
  const feasible = total <= budget
  return { feasible, overBy: feasible ? 0 : Math.round((total - budget) * 100) / 100 }
}

/** Real Gemini call → structured cooking plan. */
export async function generateMealPlan(raw) {
  const input = validateInput(raw)
  return askJson(buildPrompt(input), MEAL_PLAN_SCHEMA)
}
