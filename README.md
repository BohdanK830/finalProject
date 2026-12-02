# Library Manager (SPA)

Інформаційна система бібліотекаря для обліку книг, відвідувачів, карток видачі та перегляду статистики.

## Основний функціонал

- **Books (`/books`):** перегляд каталогу книг, додавання, редагування та видалення записів, пошук (за назвою, автором, видавництвом) та сортування з синхронізацією через URL (`useSearchParams`).
- **Visitors (`/visitors`):** база відвідувачів бібліотеки, створення та редагування карток читачів із валідацією номера телефону, пошук і сортування.
- **Cards (`/cards`):** видача книг відвідувачам (доступні лише книги з `copies > 0`), автоматичне зменшення/збільшення кількості примірників при видачі та поверненні, фіксація дати повернення.
- **Statistics (`/statistics`):** динамічний підрахунок **Топ-5 найпопулярніших книг** та **Топ-5 найактивніших відвідувачів** на основі історії видач.
- **Маршрутизація та UX:** обробка неіснуючих маршрутів (`404`), перехоплення помилок рендеру (`ErrorBoundary`), адаптивна верстка від `360px` зі станами завантаження, помилок та порожніх таблиць.

## Стек технологій

- **Core:** React 19, TypeScript, Vite
- **Routing:** React Router v8 (Data Mode)
- **Forms & Validation:** React Hook Form, Zod, `@hookform/resolvers`
- **Data Fetching & Mock API:** Axios, TanStack Query v5, `json-server`
- **Icons & Styling:** Lucide React, CSS

## Структура проєкту

```text
├── server/
│   ├── db.json                 # Локальна база даних для json-server
│   └── package.json
├── src/
│   ├── api/
│   │   ├── client.ts           # Налаштування Axios та утиліти дат
│   │   └── useLibraryApi.ts    # Хуки запитів і мутацій TanStack Query
│   ├── components/
│   │   ├── BookFormDialog.tsx
│   │   ├── NewCardDialog.tsx
│   │   ├── TableToolbar.tsx
│   │   └── VisitorFormDialog.tsx
│   ├── layouts/
│   │   └── RootLayout.tsx
│   ├── pages/
│   │   ├── BooksPage.tsx
│   │   ├── CardsPage.tsx
│   │   ├── ErrorPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   ├── StatisticsPage.tsx
│   │   └── VisitorsPage.tsx
│   ├── schemas/
│   │   └── librarySchemas.ts   # Схеми валідації Zod
│   ├── types/
│   │   └── library.types.ts    # TypeScript-інтерфейси моделей
│   ├── index.css
│   ├── main.tsx
│   └── router.tsx
├── .env.example
├── package.json
└── README.md
```

## Інструкція із запуску

### 1. Встановлення залежностей

У кореневій директорії проєкту встановіть пакети клієнта та сервера:

```bash
npm install
npm --prefix server install
```

### 2. Налаштування змінних середовища

Створіть файл `.env` у корені проєкту на основі `.env.example`:

```bash
cp .env.example .env
```

### 3. Запуск проєкту

**Варіант А — однією командою (якщо налаштовано скрипт `start` у кореневому `package.json`):**

```bash
npm start
```

**Варіант Б — у двох окремих терміналах:**

1. Запустіть локальний API-сервер (`json-server` на порту `3001`):

   ```bash
   npx --prefix server json-server --watch server/db.json --port 3001
   ```

2. У другому терміналі запустіть клієнтський застосунок:
   ```bash
   npm run dev
   ```

Після запуску відкрийте у браузері **`http://localhost:5173`**.

## Скрипти перевірки

- `npm run lint` — перевірка коду лінтером.
- `npm run build` — перевірка типізації TypeScript та продакшн-збірка проєкту.
