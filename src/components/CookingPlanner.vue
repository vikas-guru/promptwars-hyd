<script setup>
import { ref, computed, onMounted } from 'vue'
import { ai } from '../lib/gemini.js'
import { generateMealPlan, computeBudget, sumGrocery, DIETS } from '../lib/mealPlan.js'
import { loadFavorites, saveFavorite, removeFavorite, newFavoriteId } from '../lib/favorites.js'

const EXAMPLES = ['Busy WFH day', 'Post-gym dinner', 'Weekend meal prep', 'Quick veg lunch']
const SLOTS = ['breakfast', 'lunch', 'dinner']

const day = ref('')
const diet = ref('Any')
const budget = ref(500)
const people = ref(1)

const loading = ref(false)
const error = ref('')
const plan = ref(null)
const checked = ref({})

const favorites = ref([])
const showFavorites = ref(false)

onMounted(() => {
  favorites.value = loadFavorites()
})

const hasKey = computed(() => !!ai)
const budgetCheck = computed(() =>
  plan.value ? computeBudget(plan.value.estimatedTotal, Number(budget.value)) : null,
)
const groceryTotal = computed(() => (plan.value ? sumGrocery(plan.value.grocery) : 0))
const isSaved = computed(() => !!plan.value && favorites.value.some((f) => f.id === plan.value.id))

function useExample(text) {
  day.value = text
}

async function generate() {
  error.value = ''
  plan.value = null
  loading.value = true
  try {
    const result = await generateMealPlan({
      day: day.value,
      diet: diet.value,
      budget: Number(budget.value),
      people: Number(people.value),
    })
    // Attach a client id + the input context so the plan can be favorited
    // and fully re-displayed later.
    plan.value = {
      ...result,
      id: newFavoriteId(),
      day: day.value,
      diet: diet.value,
      budget: Number(budget.value),
      people: Number(people.value),
    }
    checked.value = {}
  } catch (e) {
    error.value = e.message || 'Something went wrong. Try again.'
  } finally {
    loading.value = false
  }
}

function toggleSave() {
  if (!plan.value) return
  favorites.value = isSaved.value ? removeFavorite(plan.value.id) : saveFavorite(plan.value)
}

function viewFavorite(fav) {
  day.value = fav.day || ''
  diet.value = fav.diet || 'Any'
  budget.value = fav.budget ?? 500
  people.value = fav.people ?? 1
  plan.value = fav
  checked.value = {}
  showFavorites.value = false
}

function removeFav(id) {
  favorites.value = removeFavorite(id)
}
</script>

<template>
  <div>
    <div class="grid gap-6 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-8">
      <!-- Input form -->
      <form
        class="space-y-5 self-start rounded-[22px] border border-[var(--line)] bg-[var(--paper)] p-5 shadow-[var(--shadow-soft)] sm:p-6"
        @submit.prevent="generate"
      >
        <div>
          <label for="day" class="mb-1.5 block text-sm font-semibold text-[var(--forest)]">
            How's your day?
          </label>
          <textarea
            id="day"
            v-model="day"
            rows="3"
            placeholder="e.g. Busy WFH day, gym at 6pm, want something light and quick"
            class="w-full resize-none rounded-2xl border border-[var(--line)] bg-[var(--cream)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--sage)] transition outline-none focus:border-[var(--forest)] focus:ring-2 focus:ring-[var(--forest)]/25"
          />
          <div class="mt-2 flex flex-wrap gap-1.5">
            <button
              v-for="ex in EXAMPLES"
              :key="ex"
              type="button"
              class="rounded-full border border-[var(--line-strong)] bg-[var(--paper)] px-3 py-1.5 text-xs font-medium text-[var(--forest-2)] transition outline-none hover:border-[var(--forest)] hover:bg-[var(--lime-soft)] focus-visible:ring-2 focus-visible:ring-[var(--forest)]/30"
              @click="useExample(ex)"
            >
              {{ ex }}
            </button>
          </div>
        </div>

        <div>
          <label for="diet" class="mb-1.5 block text-sm font-semibold text-[var(--forest)]">
            Diet
          </label>
          <select
            id="diet"
            v-model="diet"
            class="w-full rounded-2xl border border-[var(--line)] bg-[var(--cream)] px-3.5 py-2.5 text-sm text-[var(--ink)] transition outline-none focus:border-[var(--forest)] focus:ring-2 focus:ring-[var(--forest)]/25"
          >
            <option v-for="d in DIETS" :key="d" :value="d">
              {{ d }}
            </option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="budget" class="mb-1.5 block text-sm font-semibold text-[var(--forest)]">
              Budget (₹)
            </label>
            <input
              id="budget"
              v-model="budget"
              type="number"
              min="1"
              class="w-full rounded-2xl border border-[var(--line)] bg-[var(--cream)] px-3.5 py-2.5 text-sm text-[var(--ink)] transition outline-none focus:border-[var(--forest)] focus:ring-2 focus:ring-[var(--forest)]/25"
            />
          </div>
          <div>
            <label for="people" class="mb-1.5 block text-sm font-semibold text-[var(--forest)]">
              People
            </label>
            <input
              id="people"
              v-model="people"
              type="number"
              min="1"
              class="w-full rounded-2xl border border-[var(--line)] bg-[var(--cream)] px-3.5 py-2.5 text-sm text-[var(--ink)] transition outline-none focus:border-[var(--forest)] focus:ring-2 focus:ring-[var(--forest)]/25"
            />
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading || !day.trim() || !hasKey"
          class="w-full rounded-full bg-[var(--forest)] px-4 py-3 text-sm font-semibold text-[var(--cream-warm)] shadow-[var(--shadow-soft)] transition outline-none hover:bg-[var(--forest-2)] focus-visible:ring-2 focus-visible:ring-[var(--forest)]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--cream)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {{ loading ? 'Cooking up your plan…' : 'Generate cooking to-do list' }}
        </button>

        <p v-if="!hasKey" class="text-xs text-[var(--pink-deep)]">
          Add <code class="font-semibold">VITE_GEMINI_API_KEY</code> to
          <code class="font-semibold">.env</code> to enable AI planning.
        </p>
        <p v-if="error" class="text-xs font-medium text-[var(--pink-deep)]" role="alert">
          {{ error }}
        </p>
      </form>

      <!-- Results -->
      <div aria-live="polite" class="min-w-0">
        <!-- Empty state -->
        <div
          v-if="!plan && !loading"
          class="grid h-full min-h-56 place-items-center rounded-[22px] border border-dashed border-[var(--line-strong)] bg-[var(--paper)]/50 p-8 text-center"
        >
          <div>
            <svg
              class="mx-auto h-12 w-12 opacity-70"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <g fill="var(--lime)">
                <ellipse cx="20" cy="8" rx="4.4" ry="6.6" />
                <ellipse cx="20" cy="32" rx="4.4" ry="6.6" />
                <ellipse cx="8" cy="20" rx="6.6" ry="4.4" />
                <ellipse cx="32" cy="20" rx="6.6" ry="4.4" />
              </g>
              <circle cx="20" cy="20" r="5" fill="var(--pink)" />
            </svg>
            <p class="mt-3 text-sm text-[var(--ink-soft)]">
              Your Breakfast · Lunch · Dinner plan, grocery list, smart swaps and budget check will
              bloom here.
            </p>
          </div>
        </div>

        <!-- Loading skeleton -->
        <div v-else-if="loading" class="space-y-6" aria-hidden="true">
          <div
            class="h-20 animate-pulse rounded-[22px] border border-[var(--line)] bg-[var(--paper)]"
          />
          <div class="grid gap-3 sm:grid-cols-3">
            <div
              v-for="n in 3"
              :key="n"
              class="h-24 animate-pulse rounded-[22px] border border-[var(--line)] bg-[var(--paper)]"
            />
          </div>
          <div class="space-y-2.5 rounded-[22px] border border-[var(--line)] bg-[var(--paper)] p-4">
            <div
              v-for="n in 4"
              :key="n"
              class="h-4 animate-pulse rounded-full bg-[var(--line)]"
              :style="{ width: [92, 78, 85, 64][n - 1] + '%' }"
            />
          </div>
        </div>

        <!-- Plan -->
        <div v-else-if="plan" class="bloom-in space-y-6">
          <!-- Budget banner + save -->
          <div
            class="rounded-[22px] border p-4 sm:p-5"
            :class="
              plan.budgetFeasible
                ? 'border-[var(--lime)] bg-[var(--lime-soft)]'
                : 'border-[var(--pink)]/40 bg-[var(--rose-soft)]'
            "
          >
            <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span class="font-display text-lg text-[var(--forest)]">
                {{ plan.budgetFeasible ? 'Fits your budget' : 'Over budget' }}
              </span>
              <span class="text-sm font-medium text-[var(--ink-soft)]">
                Est. ₹{{ Math.round(plan.estimatedTotal) }} / ₹{{ budget }}
              </span>
            </div>
            <p v-if="plan.budgetNote" class="mt-1.5 text-sm text-[var(--ink-soft)]">
              {{ plan.budgetNote }}
            </p>
            <p
              v-if="budgetCheck && !budgetCheck.feasible"
              class="mt-1 text-xs text-[var(--pink-deep)]"
            >
              About ₹{{ budgetCheck.overBy }} over — see swaps below to trim it.
            </p>
            <button
              type="button"
              :aria-pressed="isSaved"
              :aria-label="
                isSaved ? 'Remove this plan from favorites' : 'Save this plan to favorites'
              "
              class="mt-3 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-[var(--forest)]/40 focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--cream)]"
              :class="
                isSaved
                  ? 'border-[var(--forest)] bg-[var(--forest)] text-[var(--cream-warm)]'
                  : 'border-[var(--line-strong)] bg-[var(--paper)] text-[var(--forest)] hover:border-[var(--forest)]'
              "
              @click="toggleSave"
            >
              <span aria-hidden="true">{{ isSaved ? '★' : '☆' }}</span>
              {{ isSaved ? 'Saved to favorites' : 'Save to favorites' }}
            </button>
          </div>

          <!-- Meals -->
          <div class="grid gap-3 sm:grid-cols-3">
            <div
              v-for="slot in SLOTS"
              :key="slot"
              class="rounded-[22px] border border-[var(--line)] bg-[var(--paper)] p-4 shadow-[var(--shadow-soft)]"
            >
              <p class="eyebrow text-[var(--forest-2)]">
                {{ slot }}
              </p>
              <p class="mt-2 text-sm leading-relaxed text-[var(--ink)]">
                {{ plan.meals[slot] }}
              </p>
            </div>
          </div>

          <!-- Grocery checklist -->
          <div
            class="rounded-[22px] border border-[var(--line)] bg-[var(--paper)] p-4 shadow-[var(--shadow-soft)] sm:p-5"
          >
            <div class="mb-3 flex items-baseline justify-between">
              <h2 class="font-display text-[15px] text-[var(--forest)]">Grocery list</h2>
              <span class="text-xs font-medium text-[var(--sage)]"
                >≈ ₹{{ Math.round(groceryTotal) }}</span
              >
            </div>
            <ul class="space-y-1">
              <li v-for="(g, i) in plan.grocery" :key="i">
                <label
                  class="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-[var(--cream-warm)]"
                >
                  <input
                    v-model="checked[i]"
                    type="checkbox"
                    class="h-4 w-4 shrink-0 accent-[var(--forest)]"
                  />
                  <span
                    class="flex-1 text-sm"
                    :class="checked[i] ? 'text-[var(--sage)] line-through' : 'text-[var(--ink)]'"
                  >
                    {{ g.item }} <span class="text-[var(--sage)]">· {{ g.quantity }}</span>
                  </span>
                  <span class="text-xs font-medium text-[var(--ink-soft)]"
                    >₹{{ Math.round(g.estCost) }}</span
                  >
                </label>
              </li>
            </ul>
          </div>

          <!-- Substitutions -->
          <div
            v-if="plan.substitutions?.length"
            class="rounded-[22px] border border-[var(--line)] bg-[var(--paper)] p-4 shadow-[var(--shadow-soft)] sm:p-5"
          >
            <h2 class="mb-3 font-display text-[15px] text-[var(--forest)]">Smart swaps</h2>
            <ul class="space-y-2.5">
              <li v-for="(s, i) in plan.substitutions" :key="i" class="text-sm">
                <span class="text-[var(--sage)] line-through">{{ s.ingredient }}</span>
                <span class="mx-1.5 font-semibold text-[var(--pink-deep)]" aria-hidden="true"
                  >→</span
                >
                <span class="font-medium text-[var(--ink)]">{{ s.swap }}</span>
                <span v-if="s.reason" class="text-[var(--sage)]"> · {{ s.reason }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Favorites -->
    <section v-if="favorites.length" class="mt-8">
      <button
        type="button"
        :aria-expanded="showFavorites"
        class="flex w-full items-center justify-between rounded-[22px] border border-[var(--line)] bg-[var(--paper)] px-5 py-3.5 text-left shadow-[var(--shadow-soft)] transition outline-none hover:border-[var(--forest)] focus-visible:ring-2 focus-visible:ring-[var(--forest)]/30"
        @click="showFavorites = !showFavorites"
      >
        <span class="font-display text-[15px] text-[var(--forest)]">
          <span aria-hidden="true">★</span> Favorites
          <span class="text-[var(--sage)]">({{ favorites.length }})</span>
        </span>
        <span class="text-sm text-[var(--sage)]">{{ showFavorites ? 'Hide' : 'Show' }}</span>
      </button>

      <ul v-if="showFavorites" class="mt-3 grid gap-3 sm:grid-cols-2">
        <li
          v-for="fav in favorites"
          :key="fav.id"
          class="rounded-[22px] border border-[var(--line)] bg-[var(--paper)] p-4 shadow-[var(--shadow-soft)]"
        >
          <p class="font-display text-sm text-[var(--forest)]">
            {{ fav.day || 'Saved plan' }}
          </p>
          <p class="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-soft)]">
            {{ fav.meals?.breakfast }} · {{ fav.meals?.lunch }} · {{ fav.meals?.dinner }}
          </p>
          <div class="mt-3 flex items-center gap-2">
            <button
              type="button"
              class="rounded-full bg-[var(--forest)] px-3 py-1.5 text-xs font-semibold text-[var(--cream-warm)] transition outline-none hover:bg-[var(--forest-2)] focus-visible:ring-2 focus-visible:ring-[var(--forest)]/40"
              @click="viewFavorite(fav)"
            >
              View
            </button>
            <button
              type="button"
              :aria-label="`Remove saved plan: ${fav.day || 'Saved plan'}`"
              class="rounded-full border border-[var(--line-strong)] px-3 py-1.5 text-xs font-medium text-[var(--pink-deep)] transition outline-none hover:border-[var(--pink)] hover:bg-[var(--rose-soft)] focus-visible:ring-2 focus-visible:ring-[var(--pink)]/40"
              @click="removeFav(fav.id)"
            >
              Remove
            </button>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
