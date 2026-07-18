<script setup>
import { ref, onMounted } from 'vue'
import AiChat from './components/AiChat.vue'
import { ai } from './lib/gemini.js'
import { isFirebaseConfigured, watchAuth, signInWithGoogle, signInGuest, logout } from './lib/firebase.js'

const user = ref(null)
onMounted(() => watchAuth((u) => (user.value = u)))

const stack = [
  { name: 'Gemini API', desc: 'Google AI — text, streaming, JSON, vision', ok: () => !!ai },
  { name: 'Firebase Auth', desc: 'Google sign-in + anonymous guests', ok: () => isFirebaseConfigured },
  { name: 'Firestore', desc: 'Realtime NoSQL database', ok: () => isFirebaseConfigured },
  { name: 'Firebase Hosting', desc: 'One-command global deploy', ok: () => true },
]
</script>

<template>
  <div class="mx-auto max-w-5xl px-6 py-10">
    <header class="flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="grid h-9 w-9 place-items-center rounded-xl bg-[var(--accent)] font-display font-bold text-white">⚡</div>
        <div>
          <p class="font-display text-lg font-semibold leading-none">PromptWars</p>
          <p class="text-xs text-white/50">Hyderabad · vibe-coding kit</p>
        </div>
      </div>
      <div class="text-sm">
        <template v-if="user">
          <span class="text-white/60">{{ user.isAnonymous ? 'Guest' : user.displayName || user.email }}</span>
          <button class="ml-3 rounded-lg border border-white/10 px-3 py-1.5 hover:bg-white/5" @click="logout">Sign out</button>
        </template>
        <template v-else-if="isFirebaseConfigured">
          <button class="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 hover:bg-white/10" @click="signInGuest">Guest</button>
          <button class="ml-2 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-medium text-white" @click="signInWithGoogle">Sign in with Google</button>
        </template>
        <span v-else class="text-xs text-amber-400">Firebase not configured</span>
      </div>
    </header>

    <main class="mt-14 grid gap-10 md:grid-cols-2 md:items-center">
      <section>
        <h1 class="font-display text-4xl font-bold leading-tight sm:text-5xl">
          Clone. Run. <span class="text-[var(--accent)]">Ship</span> the idea.
        </h1>
        <p class="mt-4 text-white/60">
          A problem-agnostic starter wired to the entire Google stack — Gemini, Firebase, Hosting.
          When the secret prompt drops, delete this hero and build the domain logic. Everything else is done.
        </p>

        <ul class="mt-7 space-y-2.5">
          <li v-for="s in stack" :key="s.name" class="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <span class="mt-1 h-2 w-2 shrink-0 rounded-full" :class="s.ok() ? 'bg-[var(--accent-2)]' : 'bg-amber-400'"></span>
            <span>
              <span class="text-sm font-medium">{{ s.name }}</span>
              <span class="ml-2 text-xs text-white/45">{{ s.desc }}</span>
            </span>
          </li>
        </ul>
        <p class="mt-5 text-xs text-white/40">Green = configured &amp; ready · Amber = add keys in <code class="text-white/60">.env</code></p>
      </section>

      <section>
        <AiChat />
      </section>
    </main>
  </div>
</template>
