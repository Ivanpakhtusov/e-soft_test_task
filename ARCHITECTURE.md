# Архитектура Task Manager

Корпоративное веб-приложение для управления задачами с иерархией пользователей (руководитель / подчинённые), JWT-авторизацией и проверкой прав на backend.

## Структура репозитория

```
e-soft_test_task/
├── docker-compose.yml      # PostgreSQL
├── ARCHITECTURE.md
├── README.md
├── backend/                # Express + Prisma + JWT
└── frontend/               # React + Vite + TanStack Query + Ant Design
```

## Backend (`backend/`)

| Слой | Назначение |
|------|------------|
| `src/server.ts` | Точка входа, HTTP-сервер |
| `src/app.ts` | Express app, middleware, роуты |
| `src/modules/auth` | login / me / logout |
| `src/modules/users` | профиль, подчинённые |
| `src/modules/tasks` | CRUD задач |
| `src/middleware` | JWT, error handler |
| `src/shared/access` | Бизнес-правила видимости и редактирования |
| `prisma/` | Schema, migrations, seed |

**Поток запроса:** `middleware (auth)` → `controller` → `service` → `Prisma` → ответ с Zod-валидацией на входе.

**Авторизация:** JWT в httpOnly cookie `access_token`, refresh через повторный login; `GET /api/auth/me` для восстановления сессии после reload.

## Frontend (`frontend/src/`)

Feature-Sliced Design (упрощённый):

| Слой | Примеры |
|------|---------|
| `app/` | Router, providers, store |
| `pages/` | LoginPage, TasksPage |
| `widgets/` | AppHeader, TaskList |
| `features/` | auth (login/logout), task-form, task-filters |
| `entities/` | user, task — типы и API-хуки |
| `shared/` | api client, UI kit, lib (dates, grouping) |

**Состояние:** TanStack Query для server state; React Hook Form + Zod для форм.

## Модель данных

- **User:** иерархия через `managerId` (руководитель → подчинённые).
- **Task:** creator, assignee, priority, status, dueDate.

## Бизнес-правила (кратко)

1. Видимость задач: только по `assigneeId` — свои задачи; руководитель видит задачи, где ответственный — подчинённый (вся ветка вниз).
2. Назначение: только себя или подчинённых (рекурсивно по дереву).
3. Редактирование: создатель — все поля; руководитель подчинённого — все поля; подчинённый на задаче от руководителя — только `status`.
4. Все проверки дублируются на backend в `shared/access/`.

## API

См. README — REST под префиксом `/api`.
