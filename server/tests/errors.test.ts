import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

const app = createApp();

describe("error handling", () => {
  it("returns 404 with an error field for an unknown route", async () => {
    const res = await request(app).get("/api/does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  it("returns a request id header", async () => {
    const res = await request(app).get("/api/health");

    expect(res.headers["x-request-id"]).toBeDefined();
  });
});
