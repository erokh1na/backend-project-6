# Менеджер задач (JS)

Таск-трекер для учёта задач с пользователями, статусами и метками. Построен на Fastify, TypeScript и Drizzle ORM, покрыт тестами, работает в Docker и отправляет ошибки в Sentry.

**Демо:** https://erokh1na-backend-project-6-2de7.twc1.net/

## Возможности

- Регистрация и вход, сессии на cookie
- CRUD для пользователей, статусов, меток и задач
- Фильтрация задач по статусу, исполнителю, метке и автору
- Интерфейс на русском и английском
- Отслеживание ошибок в Sentry

## Технологии

- Node.js, TypeScript, Fastify
- Eta, Tailwind CSS, Vite
- Drizzle ORM, PostgreSQL (Neon), PGlite для локальной разработки и тестов
- Passport, Zod, i18next
- Jest, oxlint, oxfmt
- Docker, GitHub Actions, Sentry

## Быстрый старт

```bash
make setup   # зависимости, .env, сборка, миграции
make start   # сервер и пересборка стилей
```

Приложение откроется на http://localhost:3000.
Без `DATABASE_URL` данные хранятся локально в `.pglite`.

## Команды

| Команда | Что делает |
|---|---|
| `make start` | запуск в режиме разработки |
| `make test` | тесты |
| `make lint` | oxlint, oxfmt, tsc |
| `make db-generate` | создать миграцию из схемы |
| `make db-migrate` | применить миграции |

## Переменные окружения

См. `.env.example`.

| Переменная | Назначение |
|---|---|
| `SESSION_KEY` | ключ шифрования сессий (обязательна) |
| `DATABASE_URL` | строка подключения к PostgreSQL (на проде) |
| `SENTRY_DSN` | DSN проекта в Sentry (необязательна) |

## Деплой

Docker-образ собирается из `Dockerfile`, миграции применяются при каждом старте.
Прод: Timeweb Cloud + Neon Postgres.