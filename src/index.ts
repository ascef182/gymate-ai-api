import "dotenv/config";

import { buildApp } from "./build-app.js";
import { env } from "./lib/env.js";

const app = await buildApp();

try {
  await app.listen({ host: "0.0.0.0", port: env.PORT });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
