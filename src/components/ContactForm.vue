<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import { SITE_META } from '../data/landing';

interface SelectFormatDetail {
  format?: string;
}

const FORM_NAME = 'contact';

const selectedFormatNote = ref('');
const formSubmitted = ref(false);
const isSubmitting = ref(false);
const submitError = ref('');

const form = reactive({
  name: '',
  contact: '',
  message: '',
  botField: '',
});

const errors = reactive({
  name: '',
  contact: '',
});

const submittedData = reactive({
  name: '',
  contact: '',
  format: '',
  message: '',
});

const TELEGRAM_RE = /^@[a-zA-Z0-9_]{3,32}$/;
const TELEGRAM_URL_RE = /^(https?:\/\/)?(t\.me|telegram\.me)\/[a-zA-Z0-9_]{3,32}\/?$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const messagePlaceholder = computed(() => {
  if (selectedFormatNote.value) {
    return `Интересует формат "${selectedFormatNote.value}". Расскажите пару слов о продукте и задаче...`;
  }
  return 'Расскажите пару слов о продукте, команде и текущей задаче...';
});

const emailSubject = computed(() => {
  const trimmedName = form.name.trim();
  return trimmedName
    ? `Новая заявка с MyDevRel — ${trimmedName}`
    : 'Новая заявка с MyDevRel';
});

function isValidContact(value: string): boolean {
  const trimmed = value.trim();
  return (
    TELEGRAM_RE.test(trimmed) ||
    TELEGRAM_URL_RE.test(trimmed) ||
    EMAIL_RE.test(trimmed)
  );
}

function applyFormat(formatTitle: string) {
  const clean = formatTitle.trim();
  if (!clean) return;
  selectedFormatNote.value = clean;
  submitError.value = '';
  formSubmitted.value = false;
}

function clearSelectedFormat() {
  selectedFormatNote.value = '';
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    if (url.searchParams.has('format')) {
      url.searchParams.delete('format');
      window.history.replaceState({}, '', url.toString());
    }
  }
}

function handleSelectFormatEvent(event: Event) {
  const customEvent = event as CustomEvent<SelectFormatDetail>;
  if (customEvent.detail?.format) {
    applyFormat(customEvent.detail.format);
  }
}

function validateForm(): boolean {
  let valid = true;
  errors.name = '';
  errors.contact = '';

  const trimmedName = form.name.trim();
  const trimmedContact = form.contact.trim();

  if (!trimmedName) {
    errors.name = 'Пожалуйста, укажите ваше имя.';
    valid = false;
  }

  if (!trimmedContact) {
    errors.contact = 'Укажите Telegram (@username) или Email для связи.';
    valid = false;
  } else if (!isValidContact(trimmedContact)) {
    errors.contact =
      'Введите корректный Telegram (@username или t.me/username) или Email.';
    valid = false;
  }

  return valid;
}

async function submitForm() {
  if (isSubmitting.value) return;
  submitError.value = '';

  if (!validateForm()) return;

  const trimmedName = form.name.trim();
  const trimmedContact = form.contact.trim();
  const trimmedFormat = selectedFormatNote.value.trim();
  const trimmedMessage = form.message.trim();

  const payload = new URLSearchParams({
    'form-name': FORM_NAME,
    'bot-field': form.botField,
    name: trimmedName,
    contact: trimmedContact,
    format: trimmedFormat,
    message: trimmedMessage,
    subject: emailSubject.value,
  });

  isSubmitting.value = true;

  try {
    const response = await fetch('/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: payload.toString(),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    submittedData.name = trimmedName;
    submittedData.contact = trimmedContact;
    submittedData.format = trimmedFormat;
    submittedData.message = trimmedMessage;
    formSubmitted.value = true;
  } catch {
    submitError.value =
      'Не удалось отправить заявку. Попробуйте ещё раз или напишите напрямую в Telegram.';
  } finally {
    isSubmitting.value = false;
  }
}

function resetForm() {
  form.name = '';
  form.contact = '';
  form.message = '';
  form.botField = '';
  clearSelectedFormat();
  errors.name = '';
  errors.contact = '';
  submitError.value = '';
  formSubmitted.value = false;
}

onMounted(() => {
  const params = new URLSearchParams(window.location.search);
  const queryFormat = params.get('format');
  if (queryFormat) {
    applyFormat(queryFormat);
  }
  window.addEventListener('devrel:select-format', handleSelectFormatEvent);
});

onUnmounted(() => {
  window.removeEventListener('devrel:select-format', handleSelectFormatEvent);
});
</script>

<template>
  <!-- Success State Card -->
  <div
    v-if="formSubmitted"
    class="bg-white border border-[#e0e6ed] rounded-xl p-8 text-center shadow-sm"
    role="status"
    aria-live="polite"
  >
    <div class="w-12 h-12 rounded-full bg-[#e84e2d]/10 text-[#e84e2d] flex items-center justify-center mx-auto mb-4">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </div>
    <h3 class="text-[#0e0f17] text-xl font-bold mb-2">
      Заявка отправлена
    </h3>
    <p class="text-[#6b7280] text-sm sm:text-base mb-6">
      Спасибо, {{ submittedData.name }}! Я получила ваш запрос и свяжусь по контакту {{ submittedData.contact }} в течение рабочего дня.
    </p>
    <div class="bg-[#f6f5f0] rounded-lg p-4 text-left text-sm text-[#0e0f17]/80 space-y-1.5 mb-6">
      <div><strong class="text-[#0e0f17]">Имя:</strong> {{ submittedData.name }}</div>
      <div><strong class="text-[#0e0f17]">Контакт:</strong> {{ submittedData.contact }}</div>
      <div v-if="submittedData.format">
        <strong class="text-[#0e0f17]">Формат:</strong> {{ submittedData.format }}
      </div>
      <div v-if="submittedData.message">
        <strong class="text-[#0e0f17]">О проекте:</strong> {{ submittedData.message }}
      </div>
    </div>
    <button
      type="button"
      @click="resetForm"
      class="inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-[#e0e6ed] bg-white hover:bg-[#f6f5f0] text-[#0e0f17] text-sm font-semibold transition-colors cursor-pointer"
    >
      Отправить ещё одну заявку
    </button>
  </div>

  <!-- Contact Form -->
  <form
    v-else
    :name="FORM_NAME"
    method="POST"
    action="/"
    @submit.prevent="submitForm"
    novalidate
    :aria-busy="isSubmitting"
    class="space-y-5"
  >
    <input type="hidden" name="form-name" :value="FORM_NAME" />
    <input type="hidden" name="format" :value="selectedFormatNote" />
    <input type="hidden" name="subject" :value="emailSubject" />

    <!-- Honeypot anti-spam field for Netlify Forms -->
    <p class="hidden" aria-hidden="true">
      <label>
        Не заполняйте это поле:
        <input
          v-model="form.botField"
          name="bot-field"
          type="text"
          tabindex="-1"
          autocomplete="off"
        />
      </label>
    </p>

    <!-- Selected Format Indicator -->
    <div
      v-if="selectedFormatNote"
      class="flex items-center justify-between gap-3 bg-white border border-[#e0e6ed] rounded-xl px-4 py-3 text-sm text-[#0e0f17]"
    >
      <span>Выбранный формат: <strong class="text-[#e84e2d]">{{ selectedFormatNote }}</strong></span>
      <button
        type="button"
        @click="clearSelectedFormat"
        class="text-[#6b7280] hover:text-[#0e0f17] text-xs font-medium cursor-pointer shrink-0"
      >
        Сбросить
      </button>
    </div>

    <!-- Name -->
    <div>
      <label for="contact-name" class="block text-sm font-medium text-[#0e0f17] mb-1.5">
        Имя <span class="text-[#e84e2d]">*</span>
      </label>
      <input
        id="contact-name"
        name="name"
        v-model="form.name"
        @input="errors.name = ''; submitError = ''"
        type="text"
        autocomplete="name"
        required
        :disabled="isSubmitting"
        placeholder="Как к вам обращаться"
        class="w-full px-4 py-3 rounded-lg bg-white border text-[#0e0f17] placeholder:text-[#6b7280]/60 focus:outline-none focus:ring-2 focus:ring-[#e84e2d]/30 focus:border-[#e84e2d] transition-colors disabled:opacity-60"
        :class="errors.name ? 'border-[#e84e2d]' : 'border-[#d1d5db]'"
        :aria-invalid="Boolean(errors.name)"
      />
      <p v-if="errors.name" class="mt-1.5 text-xs text-[#e84e2d]" role="alert">
        {{ errors.name }}
      </p>
    </div>

    <!-- Telegram or Email -->
    <div>
      <label for="contact-channel" class="block text-sm font-medium text-[#0e0f17] mb-1.5">
        Telegram или Email <span class="text-[#e84e2d]">*</span>
      </label>
      <input
        id="contact-channel"
        name="contact"
        v-model="form.contact"
        @input="errors.contact = ''; submitError = ''"
        type="text"
        required
        :disabled="isSubmitting"
        placeholder="@username или name@company.com"
        class="w-full px-4 py-3 rounded-lg bg-white border text-[#0e0f17] placeholder:text-[#6b7280]/60 focus:outline-none focus:ring-2 focus:ring-[#e84e2d]/30 focus:border-[#e84e2d] transition-colors disabled:opacity-60"
        :class="errors.contact ? 'border-[#e84e2d]' : 'border-[#d1d5db]'"
        :aria-invalid="Boolean(errors.contact)"
      />
      <p v-if="errors.contact" class="mt-1.5 text-xs text-[#e84e2d]" role="alert">
        {{ errors.contact }}
      </p>
    </div>

    <!-- Message -->
    <div>
      <label for="contact-message" class="block text-sm font-medium text-[#0e0f17] mb-1.5">
        Коротко о проекте и задаче
      </label>
      <textarea
        id="contact-message"
        name="message"
        v-model="form.message"
        @input="submitError = ''"
        rows="4"
        :disabled="isSubmitting"
        :placeholder="messagePlaceholder"
        class="w-full px-4 py-3 rounded-lg bg-white border border-[#d1d5db] text-[#0e0f17] placeholder:text-[#6b7280]/60 focus:outline-none focus:ring-2 focus:ring-[#e84e2d]/30 focus:border-[#e84e2d] transition-colors resize-y disabled:opacity-60"
      ></textarea>
    </div>

    <!-- Submission Error Alert -->
    <div
      v-if="submitError"
      role="alert"
      aria-live="assertive"
      class="rounded-lg border border-[#e84e2d]/40 bg-[#e84e2d]/5 px-4 py-3 text-sm text-[#0e0f17]"
    >
      {{ submitError }}
    </div>

    <!-- Submit Button -->
    <div class="pt-2 text-center">
      <button
        type="submit"
        :disabled="isSubmitting"
        class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-3.5 rounded-full bg-[#e84e2d] hover:bg-[#d14022] disabled:opacity-60 disabled:cursor-not-allowed text-white text-base font-semibold transition-colors cursor-pointer"
      >
        <svg
          v-if="isSubmitting"
          class="w-4 h-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
        {{ isSubmitting ? 'Отправка...' : 'Отправить заявку' }}
      </button>
    </div>

    <!-- Bottom Note -->
    <p class="text-center text-xs sm:text-sm text-[#6b7280] pt-2">
      Нажимая на кнопку, вы соглашаетесь с политикой конфиденциальности. Или напишите напрямую в
      <a
        :href="SITE_META.telegramUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="text-[#e84e2d] hover:text-[#d14022] underline underline-offset-2 font-medium"
      >
        Telegram
      </a>.
    </p>
  </form>
</template>
