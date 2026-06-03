# Чеклист деплоя (Render + Vercel)

## Порядок

1. Push в GitHub
2. Render: PostgreSQL + Web Service (`backend/`)
3. Vercel: Project (`frontend/`)
4. **Render:** `FRONTEND_URL=https://<your-app>.vercel.app` (без `/` в конце) → Redeploy
5. **Vercel:** удалить или оставить пустым `VITE_API_URL` (рекомендуется) → Redeploy
6. `npm run db:seed` в Render Shell (один раз)

## Render env

```env
DATABASE_URL=...
JWT_SECRET=...
NODE_ENV=production
FRONTEND_URL=https://<your-app>.vercel.app
COOKIE_SECURE=true
COOKIE_SAME_SITE=none
```

`NODE_ENV=production` включает cookie: `Secure` + `SameSite=None` автоматически.

## Vercel env (рекомендуется)

```env
# Пусто — запросы идут на тот же домен, /api проксируется на Render (vercel.json)
VITE_API_URL=
```

Обновите URL backend в `frontend/vercel.json` → `rewrites` → `destination`, если ваш Render URL другой.

### Альтернатива: прямой cross-origin

```env
VITE_API_URL=https://<your-api>.onrender.com
```

Требует `SameSite=None` + `Secure` на Render и совпадение `FRONTEND_URL`. В Chrome third-party cookies могут блокироваться — предпочтителен proxy-вариант выше.

## Проверка

- [ ] `GET https://<api>/api/health` → `status: ok`, `cookie.sameSite: "none"`
- [ ] Login `ivan` / `password123`
- [ ] После F5 сессия сохраняется
- [ ] `/api/tasks` и `/api/users/subordinates` — 200 (не 401)
- [ ] В DevTools → Network → запрос `/api/tasks` → Request Headers есть `Cookie: access_token=...`

## Частые проблемы

| Симптом | Решение |
|---------|---------|
| CORS error | `FRONTEND_URL` = точный URL Vercel, без trailing slash |
| 401 после логина | На Vercel: очистить `VITE_API_URL`, redeploy. На Render: `FRONTEND_URL`, `COOKIE_SAME_SITE=none` |
| Cookie не уходит | Proxy: `VITE_API_URL` пустой. Cross-origin: `SameSite=None` + `Secure` |
| API 404 на Vercel | Проверить `vercel.json` rewrite на ваш Render URL |
| Пустая БД | `npm run db:seed` в Render Shell |
