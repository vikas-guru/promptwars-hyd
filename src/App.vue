<script setup>
import CookingPlanner from './components/CookingPlanner.vue'
</script>

<template>
  <div class="mx-auto max-w-5xl px-6 py-10 sm:py-14">
    <header class="mb-12 flex items-center gap-3">
      <!-- Florés-style flower mark: sage petals, pink heart -->
      <svg
        class="h-10 w-10"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g fill="var(--forest-2)">
          <ellipse cx="20" cy="7" rx="4.6" ry="7" />
          <ellipse cx="20" cy="33" rx="4.6" ry="7" />
          <ellipse cx="7" cy="20" rx="7" ry="4.6" />
          <ellipse cx="33" cy="20" rx="7" ry="4.6" />
          <ellipse cx="10.8" cy="10.8" rx="6" ry="4.2" transform="rotate(45 10.8 10.8)" />
          <ellipse cx="29.2" cy="10.8" rx="6" ry="4.2" transform="rotate(-45 29.2 10.8)" />
          <ellipse cx="10.8" cy="29.2" rx="6" ry="4.2" transform="rotate(-45 10.8 29.2)" />
          <ellipse cx="29.2" cy="29.2" rx="6" ry="4.2" transform="rotate(45 29.2 29.2)" />
        </g>
        <circle cx="20" cy="20" r="5.4" fill="var(--pink)" />
      </svg>
      <div>
        <p class="font-display text-lg leading-none text-[var(--forest)]">
          cooking<span class="text-[var(--pink-deep)]">·</span>todo
        </p>
        <p class="eyebrow mt-1.5">PromptWars Hyderabad</p>
      </div>
    </header>

    <main>
      <p class="eyebrow mb-3">Your AI kitchen companion</p>
      <h1 class="font-display text-4xl leading-tight text-[var(--forest)] sm:text-5xl">
        what are you cooking <span class="text-[var(--pink-deep)]">today</span>?
      </h1>
      <p class="mt-4 mb-10 max-w-xl text-[15px] leading-relaxed text-[var(--ink-soft)]">
        Tell us about your day and budget. We plan Breakfast, Lunch &amp; Dinner, gather a grocery
        checklist, suggest smart swaps, and check it all against your budget.
      </p>
      <CookingPlanner />
    </main>

    <footer class="mt-16 border-t border-[var(--line)] pt-6 text-center text-xs text-[var(--sage)]">
      Made with fresh ingredients &amp; Gemini · PromptWars Hyderabad
    </footer>
  </div>
</template>
