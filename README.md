# Корпоративная система управления задачами

Веб-приложение для управления задачами с иерархией пользователей (руководитель / подчинённые), ролевым доступом и JWT-авторизацией.

## Стек

| Слой | Технологии |
|------|------------|
| Frontend | React 18, TypeScript, Vite, React Router, TanStack Query, React Hook Form, Zod, Ant Design, SCSS Modules |
| Backend | Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT (httpOnly cookie), bcrypt, Zod |
| Infra | Docker Compose (PostgreSQL) |

Подробнее об архитектуре: [ARCHITECTURE.md](./ARCHITECTURE.md).

## Быстрый старт

### 1. PostgreSQL (Docker)

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env   # при необходимости
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

API: `http://localhost:3001`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

UI: `http://localhost:5173` (прокси `/api` → backend)

## Prisma

| Команда | Описание |
|---------|----------|
| `npm run db:generate` | Генерация Prisma Client |
| `npm run db:push` | Применение схемы к БД (dev) |
| `npm run db:migrate` | Миграции (`prisma migrate dev`) |
| `npm run db:seed` | Заполнение тестовыми данными |

## Тестовые учётные записи

| Логин | Пароль | Роль |
|-------|--------|------|
| `ivan` | `password123` | Руководитель |
| `alex` | `password123` | Подчинённый |
| `maria` | `password123` | Подчинённый |

## Бизнес-правила

1. **Видимость:** пользователь видит задачи, где он ответственный; руководитель — также задачи подчинённых (вся ветка вниз).
2. **Назначение:** ответственным можно назначить только себя или подчинённых.
3. **Создание:** задачи можно создавать себе или подчинённым.
4. **Редактирование:** создатель и руководитель ответственного редактируют все поля; подчинённый на задаче от руководителя — только статус.
5. **Удаление:** создатель или руководитель ответственного.
6. Все проверки выполняются на **backend** (`backend/src/shared/access/`).

## API

```
POST   /api/auth/login
GET    /api/auth/me
POST   /api/auth/logout

GET    /api/users/me
GET    /api/users/subordinates

GET    /api/tasks
GET    /api/tasks/:id
POST   /api/tasks
PATCH  /api/tasks/:id
DELETE /api/tasks/:id
```

## Demo (деплой)

Рекомендуемая схема для тестового задания:

```text
Vercel   → frontend (React/Vite)
Render   → backend (Node/Express) + PostgreSQL
```

| Сервис | Платформа | Что деплоим |
|--------|-----------|-------------|
| Frontend | [Vercel](https://vercel.com/docs/frameworks/frontend/vite) | папка `frontend/` |
| Backend | [Render](https://render.com/docs) | папка `backend/` |
| PostgreSQL | Render | managed database |

После деплоя укажите в README реальные URL:

```text
Demo:
Frontend: https://your-app.vercel.app
Backend:  https://your-api.onrender.com
```

### 1. GitHub

Залейте репозиторий на GitHub (монорепо: `backend/` + `frontend/` в корне).

### 2. Render — PostgreSQL + Backend

**Вариант A (Blueprint):** в Render → **New → Blueprint** → подключите репозиторий.  
В корне уже есть [`render.yaml`](./render.yaml) — создаст БД и Web Service.

**Вариант B (вручную):**

1. **New → PostgreSQL** — скопируйте `Internal Database URL`.
2. **New → Web Service** → Node, Root Directory: `backend`.
3. **Build Command:** `npm install && npm run render:build`
4. **Start Command:** `npm run render:start`
5. **Environment variables:**

```env
DATABASE_URL=<из Render PostgreSQL>
JWT_SECRET=<длинная случайная строка>
NODE_ENV=production
FRONTEND_URL=https://your-app.vercel.app
COOKIE_SECURE=true
COOKIE_SAME_SITE=none
```

6. После первого деплоя в **Shell** сервиса (один раз):

```bash
npm run db:seed
```

Проверка: `GET https://your-api.onrender.com/api/health` → `{"status":"ok"}`.

> На free-плане Render сервис «засыпает» — первый запрос может быть медленным.

### 3. Vercel — Frontend

1. **Add New Project** → импорт из GitHub.
2. **Root Directory:** `frontend`
3. **Framework Preset:** Vite
4. **Environment variables** (рекомендуется — cookie через same-origin proxy):

```env
VITE_API_URL=
```

`frontend/vercel.json` проксирует `/api/*` на Render — cookie остаётся на домене Vercel, без third-party ограничений.

5. Deploy → URL Vercel пропишите в `FRONTEND_URL` на Render (без `/` в конце) → redeploy backend.

### Auth cookie (Vercel + Render)

| Режим | `VITE_API_URL` | Cookie |
|-------|----------------|--------|
| **Рекомендуется** | пусто + Vercel proxy | first-party на Vercel |
| Cross-origin | `https://api.onrender.com` | `Secure` + `SameSite=None` на Render |

Backend в `NODE_ENV=production`: `httpOnly`, `secure: true`, `sameSite: 'none'`.  
Локально: `sameSite: 'lax'`, `secure: false`.  
Fetch: `credentials: 'include'` (`shared/api/client.ts`).

### Локально vs production

| Переменная | Локально | Production (Vercel) |
|------------|----------|---------------------|
| `FRONTEND_URL` | `http://localhost:5173` | URL Vercel |
| `VITE_API_URL` | пусто (прокси Vite) | пусто (прокси Vercel) |
| Cookie | `lax` / `secure: false` | `none` / `secure: true` (на Render) |

Подробнее: [ARCHITECTURE.md](./ARCHITECTURE.md), конфиг Vercel: [`frontend/vercel.json`](./frontend/vercel.json).

## Code review (исправлено)

Проведён полный аудит кодовой базы. Основные исправления:

| Категория | Было | Стало |
|-----------|------|--------|
| **ТЗ / доступ** | Видимость задач по `creatorId` | Только по `assigneeId` (свои + подчинённые) |
| **Критический баг** | PATCH отправлял все поля → 403 у подчинённого | Отправляются только разрешённые поля |
| **Auth** | Logout требовал валидный JWT | Logout очищает cookie без токена |
| **Безопасность** | Timing oracle на login, нет rate limit | Dummy bcrypt + лимит 20 попыток / 15 мин |
| **Безопасность** | JWT payload без валидации | Zod-проверка `userId` + `login` |
| **UX** | Ошибка + пустой список одновременно | Empty скрыт при `isError` |
| **UX** | Имя пользователя скрыто на mobile | Truncate, видно на всех ширинах |
| **UX** | Нет удаления задач | Кнопка «Удалить» при `canDelete` |
| **Perf** | N+1 запросов иерархии | Один запрос users + BFS в памяти |

Подробный чеклист деплоя: [DEPLOY.md](./DEPLOY.md).

## Скрипты качества

```bash
# backend
cd backend && npm run lint && npm run format

# frontend
cd frontend && npm run lint && npm run format
```

## Что можно улучшить дальше

- Prisma migrations вместо `db push` в production
- CSRF-токены для cookie-based SPA
- Пагинация и серверные фильтры для `/api/tasks`
- E2E-тесты (Playwright) на сценарии прав доступа
- Code-splitting Ant Design для уменьшения bundle
