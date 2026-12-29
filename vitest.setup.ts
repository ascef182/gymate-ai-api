// Dummy values so env.ts (parsed at import time) doesn't throw during tests.
// No real network/DB connection is made — the smoke test only hits routes
// that don't touch Postgres.
process.env.NODE_ENV = "test";
process.env.PORT = process.env.PORT ?? "8081";
process.env.DATABASE_URL =
  process.env.DATABASE_URL ?? "postgresql://user:pass@localhost:5432/test";
process.env.BETTER_AUTH_SECRET = process.env.BETTER_AUTH_SECRET ?? "test-secret";
process.env.API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8081";
process.env.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? "test-client-id";
process.env.GOOGLE_CLIENT_SECRET =
  process.env.GOOGLE_CLIENT_SECRET ?? "test-client-secret";
process.env.GOOGLE_GENERATIVE_AI_API_KEY =
  process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? "test-key";
process.env.OPENAI_API_KEY = process.env.OPENAI_API_KEY ?? "test-key";
process.env.WEB_APP_BASE_URL =
  process.env.WEB_APP_BASE_URL ?? "http://localhost:3000";
