import fastifyCors from "@fastify/cors";
import fastifySwagger from "@fastify/swagger";
import Fastify, { FastifyInstance } from "fastify";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import z from "zod";

import { auth } from "./lib/auth.js";
import { env } from "./lib/env.js";
import { aiRoutes } from "./routes/ai.js";
import { homeRoutes } from "./routes/home.js";
import { meRoutes } from "./routes/me.js";
import { statsRoutes } from "./routes/stats.js";
import { workoutPlanRoutes } from "./routes/workout-plan.js";

const envToLogger = {
  development: {
    transport: {
      target: "pino-pretty",
      options: {
        translateTime: "HH:MM:ss Z",
        ignore: "pid,hostname",
      },
    },
  },
  production: true,
  test: false,
};

const docsHtml = `<!doctype html>
<html>
  <head>
    <title>GymMate AI API</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body>
    <div id="app"></div>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
    <script>
      Scalar.createApiReference("#app", {
        sources: [
          { title: "GymMate AI API", slug: "gymate-ai-api", url: "/swagger.json" },
          { title: "Auth API", slug: "auth-api", url: "/api/auth/open-api/generate-schema" },
        ],
      });
    </script>
  </body>
</html>`;

// Builds and fully registers the Fastify app WITHOUT starting the HTTP
// listener — this is what index.ts calls before app.listen(), and what
// tests call to exercise routes in-memory via app.inject().
export const fastifyOptions = {
  logger: envToLogger[env.NODE_ENV],
};

// Registers plugins and routes on an existing Fastify instance.
// index.ts creates the instance itself so Vercel detects it as the
// Fastify entrypoint.
export const configureApp = async (app: FastifyInstance) => {

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(fastifySwagger, {
    openapi: {
      info: {
        title: "GymMate AI API",
        description: "Workout plans, sessions, stats and an AI personal trainer",
        version: "1.0.0",
      },
      servers: [
        {
          description: "API Base URL",
          url: env.API_BASE_URL,
        },
      ],
    },
    transform: jsonSchemaTransform,
  });

  await app.register(fastifyCors, {
    origin: [env.WEB_APP_BASE_URL],
    credentials: true,
  });

  // API reference UI. Served as a small HTML page that loads Scalar from
  // its CDN, because the Fastify plugin reads a bundled JS file from disk
  // that Vercel's function bundle does not include.
  app.route({
    method: "GET",
    url: "/docs",
    schema: { hide: true },
    handler: (_request, reply) => {
      reply.type("text/html").send(docsHtml);
    },
  });

  // RESTful
  // Routes
  await app.register(homeRoutes, { prefix: "/home" });
  await app.register(meRoutes, { prefix: "/me" });
  await app.register(statsRoutes, { prefix: "/stats" });
  await app.register(workoutPlanRoutes, { prefix: "/workout-plans" });
  await app.register(aiRoutes, { prefix: "/ai" });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/swagger.json",
    schema: {
      hide: true,
    },
    handler: async () => {
      return app.swagger();
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/",
    schema: {
      description: "Hello world",
      tags: ["Hello World"],
      response: {
        200: z.object({
          message: z.string(),
        }),
      },
    },
    handler: () => {
      return {
        message: "Hello World",
      };
    },
  });

  app.route({
    method: ["GET", "POST"],
    url: "/api/auth/*",
    schema: {
      hide: true,
    },
    async handler(request, reply) {
      try {
        // Construct request URL
        const url = new URL(request.url, `http://${request.headers.host}`);

        // Convert Fastify headers to standard Headers object
        const headers = new Headers();
        Object.entries(request.headers).forEach(([key, value]) => {
          if (value) headers.append(key, value.toString());
        });
        // Create Fetch API-compatible request
        const req = new Request(url.toString(), {
          method: request.method,
          headers,
          ...(request.body ? { body: JSON.stringify(request.body) } : {}),
        });
        // Process authentication request
        const response = await auth.handler(req);
        // Forward response to client
        reply.status(response.status);
        response.headers.forEach((value, key) => reply.header(key, value));
        reply.send(response.body ? await response.text() : null);
      } catch (error) {
        app.log.error(error);
        reply.status(500).send({
          error: "Internal authentication error",
          code: "AUTH_FAILURE",
        });
      }
    },
  });

  return app;
};

export const buildApp = async () => configureApp(Fastify(fastifyOptions));
