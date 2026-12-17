<script setup lang="ts">
import { ref } from 'vue';
import type { FaqItem } from '../data/landing';

defineProps<{
  items: FaqItem[];
}>();

const openIndex = ref<number | null>(null);

function toggle(index: number) {
  openIndex.value = openIndex.value === index ? null : index;
}
</script>

<template>
  <div class="border-t border-white/15">
    <div
      v-for="(faq, index) in items"
      :key="faq.question"
      class="border-b border-white/15"
    >
      <button
        type="button"
        :id="`faq-trigger-${index}`"
        @click="toggle(index)"
        :aria-expanded="openIndex === index"
        :aria-controls="`faq-panel-${index}`"
        class="w-full py-6 flex items-center justify-between gap-4 text-left group cursor-pointer"
      >
        <span class="text-white text-lg sm:text-xl font-semibold leading-snug group-hover:text-white/90 transition-colors">
          {{ faq.question }}
        </span>
        <span
          class="w-8 h-8 rounded-full flex items-center justify-center text-[#e84e2d] shrink-0 transition-transform duration-300 ease-out"
          :class="openIndex === index ? 'rotate-45' : ''"
          aria-hidden="true"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 22 22">
            <path d="M0 11H22M11 0V22" />
          </svg>
        </span>
      </button>

      <div
        :id="`faq-panel-${index}`"
        role="region"
        :aria-labelledby="`faq-trigger-${index}`"
        class="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
        :class="
          openIndex === index
            ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0'
        "
      >
        <div class="overflow-hidden">
          <div class="pb-6 pr-8 text-[#d1d5db] text-sm sm:text-base leading-relaxed">
            {{ faq.answer }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
