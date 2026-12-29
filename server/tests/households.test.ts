import { describe, expect, it } from "vitest";
import { registerUser } from "./helpers";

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
