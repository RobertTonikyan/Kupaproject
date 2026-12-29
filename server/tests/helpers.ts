import request from "supertest";
import { createApp } from "../src/app";

export const app = createApp();

let counter = 0;

export async function registerUser(name = "Test User") {
  counter += 1;
  const agent = request.agent(app);
  const email = `user${counter}-${Date.now()}@test.com`;

  const res = await agent
    .post("/api/auth/register")
    .send({ fullName: name, email, password: "password123" });

  return { agent, user: res.body.user, email, password: "password123" };
}

export async function createHouseholdWithMember() {
  const owner = await registerUser("Owner");
  const member = await registerUser("Member");

  const created = await owner.agent.post("/api/households").send({ name: "Test House" });
  const household = created.body.household;

  await member.agent.post("/api/households/join").send({ inviteCode: household.inviteCode });

  return { owner, member, household };
}
