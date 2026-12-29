import "dotenv/config";

import Fastify from "fastify";

import { configureApp, fastifyOptions } from "./build-app.js";
import { env } from "./lib/env.js";

const app = await configureApp(Fastify(fastifyOptions));

try {
  await app.listen({ host: "0.0.0.0", port: env.PORT });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
