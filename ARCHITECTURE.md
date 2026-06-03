# Архитектура

Монорепо: `backend/` (Express + Prisma) и `frontend/` (React + Vite, FSD).

## Backend

```
src/
├── server.ts, app.ts
├── modules/     auth, users, tasks
├── middleware/  JWT, errors, rate limit
├── shared/access/   права на задачи
└── prisma/
```

Запрос: `auth` → `controller` → `service` → Prisma. Валидация — Zod.

**Auth:** JWT в httpOnly cookie и в теле login (`token`); клиент хранит token в `sessionStorage` и шлёт `Bearer` для cross-origin (Vercel ↔ Render).

## Frontend

```
src/
├── app/         router, providers
├── pages/       login, tasks
├── features/    auth, task-form
├── entities/    task, user API
├── widgets/     header, task list
└── shared/      api, lib (grouping, colors)
```

Состояние сервера — TanStack Query; формы — React Hook Form + Zod.

## Данные

- **User** — `managerId` (иерархия).
- **Task** — creator, assignee, priority, status, dueDate.

Правила доступа — `backend/src/shared/access/`, дублируются в UI через поле `editable` с API.
