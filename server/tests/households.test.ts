import { describe, expect, it } from "vitest";
import { createHouseholdWithMember, registerUser } from "./helpers";

describe("households", () => {
  it("creates a household and makes the creator the owner", async () => {
    const { agent } = await registerUser("Owner");

    const res = await agent.post("/api/households").send({ name: "Dizengoff 99" });

    expect(res.status).toBe(201);
    expect(res.body.role).toBe("owner");
    expect(res.body.household.inviteCode).toHaveLength(8);
  });

  it("lists only my households", async () => {
    const owner = await registerUser("Owner");
    const other = await registerUser("Other");
    await owner.agent.post("/api/households").send({ name: "My House" });

    const mine = await owner.agent.get("/api/households");
    const theirs = await other.agent.get("/api/households");

    expect(mine.body.items).toHaveLength(1);
    expect(theirs.body.items).toHaveLength(0);
  });
});

describe("membership", () => {
  it("returns 403 when a stranger reads a household", async () => {
    const { household } = await createHouseholdWithMember();
    const stranger = await registerUser("Stranger");

    const res = await stranger.agent.get(`/api/households/${household._id}`);

    expect(res.status).toBe(403);
  });

  it("returns 404 for a household that does not exist", async () => {
    const { agent } = await registerUser();

    const res = await agent.get("/api/households/64b7f0c2a1b2c3d4e5f60718");

    expect(res.status).toBe(404);
  });

  it("joins with an invite code", async () => {
    const { member, household } = await createHouseholdWithMember();

    const res = await member.agent.get(`/api/households/${household._id}`);

    expect(res.status).toBe(200);
    expect(res.body.members).toHaveLength(2);
  });

  it("returns 409 when joining the same household twice", async () => {
    const { member, household } = await createHouseholdWithMember();

    const res = await member.agent
      .post("/api/households/join")
      .send({ inviteCode: household.inviteCode });

    expect(res.status).toBe(409);
  });

  it("returns 404 for an invite code that does not exist", async () => {
    const { agent } = await registerUser();

    const res = await agent.post("/api/households/join").send({ inviteCode: "ZZZZZZZZ" });

    expect(res.status).toBe(404);
  });

  it("returns 403 when a member tries to remove another member", async () => {
    const { owner, member, household } = await createHouseholdWithMember();

    const res = await member.agent.delete(
      `/api/households/${household._id}/members/${owner.user.id}`
    );

    expect(res.status).toBe(403);
  });
});
