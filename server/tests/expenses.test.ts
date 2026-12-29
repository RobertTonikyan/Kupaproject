import request from "supertest";
import { describe, expect, it } from "vitest";
import { app, createHouseholdWithMember, registerUser } from "./helpers";

function expenseBody(paidBy: string, overrides = {}) {
  return {
    title: "Weekly groceries",
    category: "groceries",
    amountAgorot: 10000,
    date: "2026-12-01",
    paidBy,
    ...overrides,
  };
}

describe("expenses", () => {
  it("creates an expense with an equal split", async () => {
    const { owner, household } = await createHouseholdWithMember();

    const res = await owner.agent
      .post(`/api/households/${household._id}/expenses`)
      .send(expenseBody(owner.user.id));

    expect(res.status).toBe(201);
    expect(res.body.expense.shares).toHaveLength(2);
  });

  it("returns 401 without a cookie", async () => {
    const { owner, household } = await createHouseholdWithMember();

    const res = await request(app)
      .post(`/api/households/${household._id}/expenses`)
      .send(expenseBody(owner.user.id));

    expect(res.status).toBe(401);
  });

  it("returns 400 when custom shares do not add up", async () => {
    const { owner, member, household } = await createHouseholdWithMember();

    const res = await owner.agent.post(`/api/households/${household._id}/expenses`).send(
      expenseBody(owner.user.id, {
        split: "custom",
        shares: [
          { user: owner.user.id, amountAgorot: 5000 },
          { user: member.user.id, amountAgorot: 1000 },
        ],
      })
    );

    expect(res.status).toBe(400);
  });

  it("returns 403 when a stranger creates an expense in someone else's household", async () => {
    const { household } = await createHouseholdWithMember();
    const stranger = await registerUser("Stranger");

    const res = await stranger.agent
      .post(`/api/households/${household._id}/expenses`)
      .send(expenseBody(stranger.user.id));

    expect(res.status).toBe(403);
  });

  it("returns 403 when a member deletes an expense paid by someone else", async () => {
    const { owner, member, household } = await createHouseholdWithMember();
    const created = await owner.agent
      .post(`/api/households/${household._id}/expenses`)
      .send(expenseBody(owner.user.id));

    const res = await member.agent.delete(`/api/expenses/${created.body.expense._id}`);

    expect(res.status).toBe(403);
  });

  it("returns 404 for an expense that does not exist", async () => {
    const { owner } = await createHouseholdWithMember();

    const res = await owner.agent.get("/api/expenses/64b7f0c2a1b2c3d4e5f60718");

    expect(res.status).toBe(404);
  });

  it("returns 404 for an invalid id", async () => {
    const { owner } = await createHouseholdWithMember();

    const res = await owner.agent.get("/api/expenses/not-a-real-id");

    expect(res.status).toBe(404);
  });
});
