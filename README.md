# Корпоративная система управления задачами

Веб-приложение для управления задачами с иерархией пользователей (руководитель / подчинённые) и ролевым доступом.

## Demo

| | URL |
|---|-----|
| Frontend | https://e-soft-test-task-gules.vercel.app |
| Backend | https://e-soft-test-task.onrender.com |

## Стек

| Слой | Технологии |
|------|------------|
| Frontend | React 18, TypeScript, Vite, TanStack Query, Ant Design |
| Backend | Node.js, Express, Prisma, PostgreSQL, JWT, bcrypt |
| Локально | Docker Compose (PostgreSQL) |

## Быстрый старт

```bash
docker compose up -d

cd backend && cp .env.example .env && npm install
npm run db:generate && npm run db:push && npm run db:seed && npm run dev

cd frontend && npm install && npm run dev
```

- API: http://localhost:3001  
- UI: http://localhost:5173  

## Учётные записи (seed)

| Логин | Пароль | Роль |
|-------|--------|------|
| `ivan` | `password123` | Руководитель |
| `alex` | `password123` | Подчинённый |
| `maria` | `password123` | Подчинённый |

## Бизнес-правила

1. Видны задачи, где пользователь ответственный; руководитель — также задачи подчинённых.
2. Назначить можно только себя или подчинённых.
3. Редактируют все поля: создатель и руководитель ответственного; подчинённый на задаче от руководителя — только статус.
4. Проверки прав — на backend (`backend/src/shared/access/`).

Цвет заголовка задачи: **зелёный** — выполнена, **красный** — просрочена, **серый** — остальные.

## API

```
POST   /api/auth/login     GET    /api/auth/me
POST   /api/auth/logout    GET    /api/users/me
GET    /api/users/subordinates
GET    /api/tasks          GET    /api/tasks/:id
POST   /api/tasks          PATCH  /api/tasks/:id
DELETE /api/tasks/:id
```

## Деплой (Vercel + Render)

**Render** (`backend/`, Root Directory: `backend`):

```env
NODE_ENV=production
DATABASE_URL=...
JWT_SECRET=...
FRONTEND_URL=https://e-soft-test-task-gules.vercel.app
COOKIE_SECURE=true
COOKIE_SAME_SITE=none
```

После первого деплоя в Shell: `npm run db:seed`

**Vercel** (`frontend/`): `VITE_API_URL` пустой или `https://e-soft-test-task.onrender.com`.  
Сессия: JWT в `sessionStorage` + `Authorization: Bearer` (и httpOnly cookie на backend).

Подробнее о структуре кода: [ARCHITECTURE.md](./ARCHITECTURE.md).
