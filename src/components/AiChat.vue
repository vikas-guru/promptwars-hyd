<script setup>
import { ref, nextTick } from 'vue'
import { askStream, ai } from '../lib/gemini.js'

const input = ref('')
const busy = ref(false)
const error = ref('')
const messages = ref([
  {
    role: 'model',
    text: "Hi! I'm Gemini, wired into this scaffold. Ask me anything — or swap this panel for whatever the problem statement needs.",
  },
])
const scroller = ref(null)

async function send() {
  const text = input.value.trim()
  if (!text || busy.value) return
  error.value = ''
  input.value = ''
  messages.value.push({ role: 'user', text })
  const reply = { role: 'model', text: '' }
  messages.value.push(reply)
  busy.value = true
  await scrollDown()
  try {
    for await (const chunk of askStream(text)) {
      reply.text += chunk
      await scrollDown()
    }
  } catch (e) {
    error.value = e.message
    messages.value.pop() // drop the empty model bubble
  } finally {
    busy.value = false
  }
}

async function scrollDown() {
  await nextTick()
  scroller.value?.scrollTo({ top: scroller.value.scrollHeight })
}
</script>

<template>
  <div
    class="flex flex-col rounded-2xl border border-white/10 bg-[var(--panel)]/80 backdrop-blur h-[440px] overflow-hidden"
  >
    <div class="flex items-center gap-2 px-4 py-3 border-b border-white/10">
      <span
        class="h-2.5 w-2.5 rounded-full"
        :class="ai ? 'bg-[var(--accent-2)]' : 'bg-amber-400'"
      />
      <span class="text-sm font-medium">{{
        ai ? 'Gemini 2.5 Flash — live' : 'Gemini not configured'
      }}</span>
    </div>

    <div ref="scroller" class="flex-1 overflow-y-auto px-4 py-4 space-y-3">
      <div
        v-for="(m, i) in messages"
        :key="i"
        class="flex"
        :class="m.role === 'user' ? 'justify-end' : 'justify-start'"
      >
        <div
          class="max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
          :class="
            m.role === 'user'
              ? 'bg-[var(--accent)] text-white'
              : 'bg-white/5 border border-white/10'
          "
        >
          {{ m.text || '…' }}
        </div>
      </div>
      <p v-if="error" class="text-sm text-red-400">
        {{ error }}
      </p>
    </div>

    <form class="flex gap-2 p-3 border-t border-white/10" @submit.prevent="send">
      <input
        v-model="input"
        :disabled="!ai || busy"
        placeholder="Message Gemini…"
        class="flex-1 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] disabled:opacity-50"
      />
      <button
        type="submit"
        :disabled="!ai || busy"
        class="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
      >
        {{ busy ? '…' : 'Send' }}
      </button>
    </form>
  </div>
</template>
