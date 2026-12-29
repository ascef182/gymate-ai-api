# GymMate AI · API

**REST API for a workout-tracking app with an AI personal trainer that builds training plans through chat, using tool calling against the user's real data.**

[![CI](https://github.com/ascef182/gymate-ai-api/actions/workflows/ci.yml/badge.svg)](https://github.com/ascef182/gymate-ai-api/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Fastify](https://img.shields.io/badge/Fastify-5-000000?logo=fastify&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)

Live demo: **[gymate-ai-web.vercel.app](https://gymate-ai-web.vercel.app)** · API docs: **[gymate-ai-api.vercel.app/docs](https://gymate-ai-api.vercel.app/docs)** · Web client: [gymate-ai-web](https://github.com/ascef182/gymate-ai-web)

> Built during the Full Stack Club bootcamp and extended on my own with environment validation, a smoke-test suite, CI and a production Docker image.

## What it does

- **AI personal trainer.** `POST /ai` streams a chat (Vercel AI SDK, `gpt-4o-mini`). The model can only act through four server-side tools: read the user's body data, update it, list plans, and create a 7-day plan. The user id comes from the authenticated session, never from the model.
- **Workout plans.** Create, list and read plans, days and exercises. Only one active plan per user.
- **Workout sessions.** Start and complete a day's session, with domain errors such as `WorkoutPlanNotActiveError` and `SessionAlreadyStartedError` mapped to proper HTTP status codes.
- **Home and stats.** Weekly consistency, streaks and completion rates for a date range.
- **Auth.** Google sign-in with Better Auth, session cookies, every route checks ownership of the resource it touches.

## Design choices

| Choice | Why |
|---|---|
| Use cases in `src/usecases`, thin routes in `src/routes` | Business rules are testable without HTTP and reusable by the AI tools |
| Zod as the Fastify type provider | One schema validates the request, types the handler and generates the OpenAPI spec |
| OpenAPI at `/swagger.json`, Scalar UI at `/docs` | The web client generates its typed fetch layer from this spec (Orval) |
| Env validated with Zod at boot | The app refuses to start with a missing or malformed secret |
| `buildApp()` separated from `listen()` | Tests exercise routes in memory with `app.inject()`, no port or real server |
| Multi-stage Dockerfile | Small production image with only runtime dependencies |

## Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/home/:date` | Home screen data for a given day |
| GET, PUT | `/me` | Profile and training data (weight, height, age, body fat) |
| GET | `/stats` | Consistency and completion stats for a period |
| GET, POST | `/workout-plans` | List or create plans |
| GET | `/workout-plans/:planId` | Plan with its days |
| GET | `/workout-plans/:planId/days/:dayId` | Day with exercises and sessions |
| POST | `/workout-plans/:planId/days/:dayId/sessions` | Start a session |
| PATCH | `/workout-plans/:planId/days/:dayId/sessions/:sessionId` | Complete a session |
| POST | `/ai` | Streamed chat with the AI trainer |
| * | `/api/auth/*` | Better Auth (Google OAuth) |

## Data model

`User` 1:N `WorkoutPlan` 1:N `WorkoutDay` 1:N `WorkoutExercise`, and `WorkoutDay` 1:N `WorkoutSession`. Weight is stored in grams and body fat as an integer percentage to avoid floating point issues. Full schema in [`prisma/schema.prisma`](prisma/schema.prisma).

## Running locally

Requires Node 24 and pnpm 10.

```bash
pnpm install
docker compose up -d                 # PostgreSQL 16
cp .env.example .env                 # fill in the values below
pnpm exec prisma migrate dev
pnpm dev                             # http://localhost:8081, docs at /docs
```

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Random 32+ character secret for sessions |
| `API_BASE_URL` | Public URL of this API |
| `WEB_APP_BASE_URL` | URL of the web client (CORS and trusted origin) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth client |
| `OPENAI_API_KEY` | Used by the AI trainer |

## Tests and CI

```bash
pnpm test        # Vitest
pnpm run build   # prisma generate + tsc
```

GitHub Actions runs the type-checked build and the test suite on every push and pull request.

## Roadmap

- Integration tests for the use cases against a disposable PostgreSQL
- Rate limiting and a per-user budget on `/ai`

---

Made by [Pâm Ascef](https://github.com/ascef182), full stack developer.
