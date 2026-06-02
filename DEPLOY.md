# Чеклист деплоя (Render + Vercel)

## Порядок

1. Push в GitHub
2. Render: PostgreSQL + Web Service (`backend/`)
3. Vercel: Project (`frontend/`)
4. Обновить `FRONTEND_URL` на Render → Redeploy backend
5. `npm run db:seed` в Render Shell (один раз)

## Render env

```env
DATABASE_URL=...
JWT_SECRET=...
NODE_ENV=production
FRONTEND_URL=https://<your-app>.vercel.app
COOKIE_SECURE=true
COOKIE_SAME_SITE=none
```

## Vercel env

```env
VITE_API_URL=https://<your-api>.onrender.com
```

## Проверка

- [ ] `https://<api>/api/health` → ok
- [ ] Login `ivan` / `password123` на фронте
- [ ] После F5 сессия сохраняется
- [ ] Список задач загружается

## Частые проблемы

| Симптом | Решение |
|---------|---------|
| CORS error | `FRONTEND_URL` должен совпадать с URL Vercel (без `/` в конце) |
| 401 после логина | `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true` на Render |
| API 404 на Vercel | `VITE_API_URL` указывает на Render, не на Vercel |
| Пустая БД | Выполнить `npm run db:seed` в Render Shell |
