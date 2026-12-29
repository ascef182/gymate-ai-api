import { describe, expect, it } from "vitest";

import { buildApp } from "./build-app.js";

describe("smoke", () => {
  it("GET / responds 200 with the Hello World payload", async () => {
    const app = await buildApp();

    const response = await app.inject({ method: "GET", url: "/" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ message: "Hello World" });

    await app.close();
  });

  it("GET /swagger.json responds 200 (confirms the app registered its routes/plugins)", async () => {
    const app = await buildApp();

    const response = await app.inject({ method: "GET", url: "/swagger.json" });

    expect(response.statusCode).toBe(200);

    await app.close();
  });
});
