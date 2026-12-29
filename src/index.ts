import "dotenv/config";

import type { IncomingMessage, ServerResponse } from "node:http";

import Fastify from "fastify";

import { configureApp, fastifyOptions } from "./build-app.js";
import { env } from "./lib/env.js";

const app = Fastify(fastifyOptions);
const ready = configureApp(app).then(() => app.ready());

// On Vercel the platform calls this handler for each request.
export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  await ready;
  app.server.emit("request", req, res);
}

// Everywhere else (local dev, Docker) start a normal HTTP server.
if (!process.env.VERCEL) {
  ready
    .then(() => app.listen({ host: "0.0.0.0", port: env.PORT }))
    .catch((err) => {
      app.log.error(err);
      process.exit(1);
    });
}
