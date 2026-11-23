import request from "supertest";
import app from "../app.js";
import {
    connectTestDb,
    clearTestDb,
    closeTestDb
} from "./helpers/testDb.js";
import { createUserAndLogin } from "./helpers/authHelpers.js";

beforeAll(connectTestDb);
beforeEach(clearTestDb);
afterAll(closeTestDb);

const sampleRoute = {
    routeNumber: "138",
    origin: "Colombo",
    destination: "Maharagama",
    stops: ["Fort", "Pettah"],
    description: "Test route"
};

const adminToken = async () =>
    (await createUserAndLogin({ role: "admin", email: "admin@example.com" })).token;

const passengerToken = async () =>
    (await createUserAndLogin({ email: "passenger@example.com" })).token;

describe("Routes API", () => {
    test("anyone can list routes (empty at first)", async () => {
        const response = await request(app).get("/api/routes");

        expect(response.statusCode).toBe(200);
        expect(response.body.routes).toEqual([]);
    });

    test("creating a route without a token is rejected", async () => {
        const response = await request(app).post("/api/routes").send(sampleRoute);
        expect(response.statusCode).toBe(401);
    });

    test("a passenger cannot create a route", async () => {
        const token = await passengerToken();

        const response = await request(app)
            .post("/api/routes")
            .set("Authorization", `Bearer ${token}`)
            .send(sampleRoute);

        expect(response.statusCode).toBe(403);
    });

    test("an admin can create, read, update and delete a route", async () => {
        const token = await adminToken();

        const created = await request(app)
            .post("/api/routes")
            .set("Authorization", `Bearer ${token}`)
            .send(sampleRoute);

        expect(created.statusCode).toBe(201);
        const id = created.body.route._id;

        const listed = await request(app).get("/api/routes");
        expect(listed.body.count).toBe(1);

        const single = await request(app).get(`/api/routes/${id}`);
        expect(single.statusCode).toBe(200);
        expect(single.body.route.origin).toBe("Colombo");

        const updated = await request(app)
            .put(`/api/routes/${id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ ...sampleRoute, destination: "Homagama" });

        expect(updated.statusCode).toBe(200);
        expect(updated.body.route.destination).toBe("Homagama");

        const deleted = await request(app)
            .delete(`/api/routes/${id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(deleted.statusCode).toBe(200);

        const afterDelete = await request(app).get(`/api/routes/${id}`);
        expect(afterDelete.statusCode).toBe(404);
    });

    test("rejects a duplicate route number", async () => {
        const token = await adminToken();

        await request(app)
            .post("/api/routes")
            .set("Authorization", `Bearer ${token}`)
            .send(sampleRoute);

        const response = await request(app)
            .post("/api/routes")
            .set("Authorization", `Bearer ${token}`)
            .send(sampleRoute);

        expect(response.statusCode).toBe(409);
    });

    test("rejects missing or invalid fields", async () => {
        const token = await adminToken();

        const missing = await request(app)
            .post("/api/routes")
            .set("Authorization", `Bearer ${token}`)
            .send({ routeNumber: "1" });

        expect(missing.statusCode).toBe(400);

        const badStops = await request(app)
            .post("/api/routes")
            .set("Authorization", `Bearer ${token}`)
            .send({ ...sampleRoute, stops: "not-a-list" });

        expect(badStops.statusCode).toBe(400);
    });

    test("search finds routes by number or place (case-insensitive)", async () => {
        const token = await adminToken();

        await request(app)
            .post("/api/routes")
            .set("Authorization", `Bearer ${token}`)
            .send(sampleRoute);

        const found = await request(app).get("/api/routes?q=maha");
        expect(found.body.count).toBe(1);

        const notFound = await request(app).get("/api/routes?q=kandy");
        expect(notFound.body.count).toBe(0);
    });

    test("a special character in the search does not crash the server", async () => {
        const response = await request(app).get("/api/routes?q=(");
        expect(response.statusCode).toBe(200);
    });

    test("an invalid route id returns 400", async () => {
        const response = await request(app).get("/api/routes/not-an-id");
        expect(response.statusCode).toBe(400);
    });
});
