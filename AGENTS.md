# AGENTS.md

Инструкции и контекст для AI-агентов, работающих с этим репозиторием.

## 1. О проекте и стеке

Личный сайт-визитка и блог **Наталии Макаровой (`MyDevRel`)** — независимого эксперта по DevRel, TechPR и Developer Marketing (Telegram-канал: `https://t.me/My_DevRel`).

- **Фреймворк**: Astro 5 (`output: 'static'`)
- **Интерактивные острова**: Vue 3 (`@astrojs/vue`, `<script setup lang="ts">`)
- **Стили**: Tailwind CSS v4 (`@tailwindcss/vite`) + `@tailwindcss/typography`
- **Типизация**: TypeScript в режиме `astro/tsconfigs/strict`
- **Контент блога**: Astro 5 Content Layer API (`src/content.config.ts` + Markdown в `src/content/blog/`)

---

## 2. Структура репозитория

```text
├── astro.config.mjs           # Конфигурация Astro (site, @astrojs/vue, @tailwindcss/vite)
├── tsconfig.json              # Строгая конфигурация TypeScript (astro/tsconfigs/strict)
├── src/
│   ├── styles/
│   │   └── global.css         # Tailwind v4 (@import "tailwindcss", @plugin, @theme)
│   ├── data/
│   │   └── landing.ts         # Единый типизированный источник данных лендинга
│   ├── layouts/
│   │   └── BaseLayout.astro   # Общий лейаут, Google Fonts (Manrope), динамические SEO/OG-теги
│   ├── components/
│   │   ├── Header.vue         # [client:load] Шапка, навигация, мобильное меню
│   │   ├── FaqAccordion.vue   # [client:visible] Плавный аккордеон FAQ
│   │   ├── ContactForm.vue    # [client:visible] Форма заявки с валидацией и выбором формата
│   │   ├── Hero.astro         # Статичные секции (0 КБ клиентского JS)
│   │   ├── Tasks.astro
│   │   ├── Cases.astro
│   │   ├── Reviews.astro
│   │   ├── About.astro
│   │   ├── Formats.astro
│   │   ├── FaqSection.astro   # Обёртка секции #faq вокруг FaqAccordion.vue
│   │   ├── ContactSection.astro # Обёртка секции #contact вокруг ContactForm.vue
│   │   └── Footer.astro
│   ├── content.config.ts      # Zod-схема коллекции blog
│   ├── content/blog/*.md      # Статьи блога в Markdown
│   └── pages/
│       ├── index.astro        # Главная страница (лендинг)
│       └── blog/
│           ├── index.astro    # Список статей (/blog)
│           └── [slug].astro   # Страница статьи (/blog/<slug>)
```

Не редактируйте вручную `dist/` и `.astro/` — это генерируемые директории.

---

## 3. Архитектурные правила

1. **Zero-JS по умолчанию**:
   - Любые статичные блоки реализуйте как `.astro`-компоненты без клиентского JS.
   - Используйте Vue 3 только для компонентов с реальной клиентской интерактивностью.
   - Для островов ниже первого экрана применяйте `client:visible`, для шапки — `client:load`.
2. **Единый источник данных**:
   - Тексты, списки (`tasks`, `cases`, `reviews`, `formats`, `faqs`, `metrics`, `navLinks`) и базовые метаданные (`SITE_META`) храните в `src/data/landing.ts` с явными TypeScript-интерфейсами.
3. **Контракт «Форматы работы» → «Форма заявки»**:
   - `Formats.astro` остаётся статическим `.astro`-компонентом. Кнопки выбора формата передают название формата в `ContactForm.vue` двумя способами одновременно: через query-параметр `/?format=...#contact` и кастомное событие `window.dispatchEvent(new CustomEvent('devrel:select-format', { detail: { format } }))`.
   - Это гарантирует корректную подстановку формата даже до гидрации `ContactForm.vue` (`client:visible`). Не ломайте этот механизм при рефакторинге.
4. **Навигация между главной и блогом**:
   - Все якорные ссылки в `Header.vue` и `Footer.astro` должны начинаться со слеша (`/#tasks`, `/#cases`, `/#about`, `/#formats`, `/#reviews`, `/#contact`), чтобы корректно работать со страниц `/blog` и `/blog/[slug]`.
5. **Валидация формы (`ContactForm.vue`)**:
   - Поле контакта обязано принимать и Telegram (`@username`, `t.me/username`), и Email.
   - Сейчас форма работает в клиентском демо-режиме (показывает карточку подтверждения). При подключении бэкенда/вебхука (например, Telegram Bot API, Formspree или собственного endpoint) сохраните текущую валидацию, доступность (`role="alert"`, `aria-invalid`, `aria-live`) и состояние сброса.
6. **Изображения и фолбэки**:
   - Для всех внешних картинок сохраняйте аккуратные zero-JS фолбэки (как круглые инициалы в `Reviews.astro` и карточка `НМ` в `About.astro`), чтобы верстка не ломалась при недоступности CDN.
   - **Известная деталь**: `SITE_META.aboutPortraitUrl` в `src/data/landing.ts` сейчас намеренно пустой (исходный URL Tilda отдавал пустую серую PNG-заглушку 650 байт). Когда появится реальное фото Наталии (для Hero и/или «Обо мне»), положите его в `public/images/` (или `src/assets/`) и пропишите путь в `SITE_META.aboutPortraitUrl` / `Hero.astro`.

---

## 4. Дизайн-система и стилизация

- **Tailwind CSS v4**: настройка темы и подключение `@plugin "@tailwindcss/typography"` находятся в `src/styles/global.css`. Не создавайте устаревший `tailwind.config.js` без веской причины.
- **Палитра**:
  - Тёмный фон: `#0e0f17` (`--color-dark`)
  - Светлый фон: `#f6f5f0` (`--color-light`)
  - Акцент: `#e84e2d` (`--color-accent`), ховер `#d14022` (`--color-accent-hover`)
  - Границы светлых карточек: `#e0e6ed` (`--color-card-border`)
  - Основной текст на тёмном фоне: `#ffffff` (заголовки), `#d1d5db` (основной), `#9ca3af` (вторичный)
  - Основной текст на светлом фоне: `#0e0f17`, `#0e0f17/80`, `#6b7280`
- **Ритм страниц**:
  - Главная строится на строгом чередовании тёмных и светлых секций.
  - Страницы блога используют тёмную шапку (`#0e0f17`) и светлую основную область (`#f6f5f0`) с белыми карточками (`rounded-[12px] border border-[#e0e6ed]`).
- **Типографика**: шрифт `Manrope`; в статьях блога используется `prose` с кастомизацией акцентов под `#0e0f17` и `#e84e2d`.

---

## 5. Ведение блога (`src/content/blog/`)

Схема в `src/content.config.ts`:

```yaml
---
title: "Заголовок статьи"
description: "Краткое описание для карточки блога и meta description / OG"
pubDate: 2026-09-24
tags: ["DevRel", "Open Source"]
draft: false
---
```

- Имена файлов — в `kebab-case` на латинице (например, `devrel-and-two-ctos.md`), они напрямую формируют URL `/blog/<slug>`.
- Статьи с `draft: true` видны в `astro dev`, но автоматически исключаются из `astro build`.
- **Если переносите пост из Telegram-канала `@My_DevRel`**:
  - Сохраняйте авторский тон, формулировки и логику Наталии; исправляйте только очевидные опечатки и оформляйте текст в чистый Markdown (подзаголовки `##`, списки, цитаты `>`).
  - Внизу статьи оставляйте ссылку на оригинальный пост в Telegram (`https://t.me/My_DevRel/<id>`).
  - Не добавляйте в блог короткие анонсы, репосты чужих каналов и однострочные заметки.

---

## 6. Команды и проверка качества

```bash
npm run dev       # Dev-сервер Astro (http://localhost:4321)
npm run check     # Строгая проверка типов (astro check)
npm run build     # Проверка типов + production-сборка (astro check && astro build)
npm run preview   # Предпросмотр собранного dist/
```

**Правила верификации**:
- После любых изменений в коде, стилях, конфигах или Markdown-статьях обязательно запускайте `npm run build` и убеждайтесь, что `astro check` завершается с `0 errors, 0 warnings`, а все ожидаемые маршруты сгенерированы в `dist/`.
- В изолированных/sandbox-окружениях без доступа к `~/.config` запускайте сборку с `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/.config`.
- Для быстрого локального просмотра уже собранной статики без Node.js подходит `python3 -m http.server 4321 --directory dist`.
