import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./helpers";

const validUser = {
  fullName: "Dana Levi",
  email: "dana@test.com",
  password: "password123",
};

describe("POST /api/auth/register", () => {
  it("creates a user and sets an httpOnly cookie", async () => {
    const res = await request(app).post("/api/auth/register").send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("dana@test.com");
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.headers["set-cookie"][0]).toContain("HttpOnly");
  });

  it("returns 409 when the email already exists", async () => {
    await request(app).post("/api/auth/register").send(validUser);
    const res = await request(app).post("/api/auth/register").send(validUser);

    expect(res.status).toBe(409);
  });

  it("returns 400 when the password is too short", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...validUser, password: "123" });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("password");
  });
});

describe("POST /api/auth/login", () => {
  it("returns 401 for a wrong password", async () => {
    await request(app).post("/api/auth/register").send(validUser);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: validUser.email, password: "wrong-password" });

    expect(res.status).toBe(401);
  });

  it("logs in with the right password", async () => {
    await request(app).post("/api/auth/register").send(validUser);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: validUser.email, password: validUser.password });

    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]).toBeDefined();
  });
});

describe("GET /api/auth/me", () => {
  it("returns 401 without a cookie", async () => {
    const res = await request(app).get("/api/auth/me");

    expect(res.status).toBe(401);
  });

  it("returns the user without passwordHash", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/register").send(validUser);
    const res = await agent.get("/api/auth/me");

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(validUser.email);
    expect(res.body.user.passwordHash).toBeUndefined();
  });
});
