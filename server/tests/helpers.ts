import request from "supertest";
import { createApp } from "../src/app"

export const app = createApp();

let counter = 0;

export async function registerUser(name = "Test User"){
    counter +=1;
    const agent = request.agent(app);
    const email = `user${counter}-${Date.now()}@test.com`;

    const res = await agent
    .post("/api/auth/register")
    .send({ fullName: name, email, password: "password123"});

    return { agent, user: res.body.user, email, password: "password123"}
}