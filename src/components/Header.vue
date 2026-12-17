<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { navLinks, SITE_META, type NavLink } from '../data/landing';
import { BASE_PREFIX, HOME_URL, withBase } from '../utils/url';

const props = withDefaults(
  defineProps<{
    currentPath?: string;
  }>(),
  {
    currentPath: '/',
  }
);

const mobileMenuOpen = ref(false);

function isHomePage(): boolean {
  const path =
    typeof window !== 'undefined' ? window.location.pathname : props.currentPath;
  return (
    path === HOME_URL ||
    path === BASE_PREFIX ||
    path === `${HOME_URL}index.html`
  );
}

function isLinkActive(item: NavLink): boolean {
  if (item.href === '/blog') {
    const blogPrefix = withBase('/blog');
    return (
      props.currentPath === blogPrefix ||
      props.currentPath.startsWith(`${blogPrefix}/`)
    );
  }
  return false;
}

function handleNavClick(event: MouseEvent, sectionId?: string) {
  mobileMenuOpen.value = false;
  if (!sectionId || !isHomePage()) {
    return;
  }

  const target = document.getElementById(sectionId);
  if (target) {
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState(
      null,
      '',
      sectionId === 'top' ? HOME_URL : withBase(`/#${sectionId}`)
    );
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && mobileMenuOpen.value) {
    mobileMenuOpen.value = false;
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <header class="sticky top-0 z-50 bg-[#0e0f17]/95 backdrop-blur-md border-b border-white/10">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[70px] flex items-center justify-between gap-4">
      <!-- Logo -->
      <a
        :href="withBase('/#top')"
        @click="handleNavClick($event, 'top')"
        class="text-lg sm:text-xl font-bold text-white tracking-tight hover:text-white/90 transition-colors shrink-0"
      >
        {{ SITE_META.brand }}
      </a>

      <!-- Desktop Navigation -->
      <nav class="hidden lg:flex items-center gap-7" aria-label="Основная навигация">
        <a
          v-for="item in navLinks"
          :key="item.href"
          :href="withBase(item.href)"
          @click="handleNavClick($event, item.sectionId)"
          class="text-sm font-semibold transition-colors"
          :class="
            isLinkActive(item)
              ? 'text-[#e84e2d]'
              : 'text-white/85 hover:text-[#e84e2d]'
          "
          :aria-current="isLinkActive(item) ? 'page' : undefined"
        >
          {{ item.label }}
        </a>
      </nav>

      <!-- Desktop CTA -->
      <div class="hidden lg:block shrink-0">
        <a
          :href="withBase('/#contact')"
          @click="handleNavClick($event, 'contact')"
          class="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white text-[#e84e2d] text-sm font-semibold hover:bg-[#f6f5f0] transition-colors"
        >
          Обсудить проект
        </a>
      </div>

      <!-- Mobile Menu Toggle -->
      <button
        type="button"
        @click="mobileMenuOpen = !mobileMenuOpen"
        class="lg:hidden inline-flex items-center justify-center p-2.5 rounded-xl text-white hover:bg-white/10 transition-colors cursor-pointer"
        :aria-expanded="mobileMenuOpen"
        aria-controls="mobile-nav-menu"
        :aria-label="mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'"
      >
        <svg
          v-if="!mobileMenuOpen"
          class="w-6 h-6"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <svg
          v-else
          class="w-6 h-6"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Mobile Dropdown Menu -->
    <div
      v-show="mobileMenuOpen"
      id="mobile-nav-menu"
      class="lg:hidden bg-[#0e0f17] border-t border-white/10 px-4 pt-4 pb-6 space-y-2"
    >
      <a
        v-for="item in navLinks"
        :key="item.href"
        :href="withBase(item.href)"
        @click="handleNavClick($event, item.sectionId)"
        class="block px-3 py-2.5 rounded-xl text-base font-semibold transition-colors"
        :class="
          isLinkActive(item)
            ? 'text-[#e84e2d] bg-white/5'
            : 'text-white/90 hover:bg-white/5 hover:text-[#e84e2d]'
        "
        :aria-current="isLinkActive(item) ? 'page' : undefined"
      >
        {{ item.label }}
      </a>
      <div class="pt-3">
        <a
          :href="withBase('/#contact')"
          @click="handleNavClick($event, 'contact')"
          class="block w-full text-center px-5 py-3 rounded-full bg-white text-[#e84e2d] text-sm font-semibold hover:bg-[#f6f5f0] transition-colors"
        >
          Обсудить проект
        </a>
      </div>
    </div>
  </header>
</template>
