import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app.js";
import User from "../models/User.js";
import {
    connectTestDb,
    clearTestDb,
    closeTestDb
} from "./helpers/testDb.js";
import {
    validUser,
    registerUser,
    loginUser,
    createUserAndLogin
} from "./helpers/authHelpers.js";

beforeAll(connectTestDb);
beforeEach(clearTestDb);
afterAll(closeTestDb);

describe("Registration", () => {
    test("registers a new user and never returns the password", async () => {
        const response = await registerUser();

        expect(response.statusCode).toBe(201);
        expect(response.body.user.email).toBe(validUser.email);
        expect(response.body.user.role).toBe("passenger");
        expect(response.body.user.password).toBeUndefined();
    });

    test("stores a bcrypt hash, not the plain password", async () => {
        await registerUser();

        const saved = await User.findOne({ email: validUser.email });

        expect(saved.password).not.toBe(validUser.password);
        expect(saved.password.startsWith("$2")).toBe(true);
    });

    test("ignores a role sent by the client (no self-registration as admin)", async () => {
        const response = await registerUser({ role: "admin" });

        expect(response.statusCode).toBe(201);
        expect(response.body.user.role).toBe("passenger");
    });

    test("rejects a duplicate email (also when the capital letters differ)", async () => {
        await registerUser();

        const response = await registerUser({
            email: validUser.email.toUpperCase()
        });

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe("Email is already registered");
    });

    test("rejects an invalid email address", async () => {
        const response = await registerUser({ email: "not-an-email" });
        expect(response.statusCode).toBe(400);
    });

    test("rejects a password shorter than 8 characters", async () => {
        const response = await registerUser({ password: "short" });
        expect(response.statusCode).toBe(400);
    });

    test("rejects non-text values (NoSQL injection attempt)", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Hacker",
                email: { $ne: null },
                password: "password123"
            });

        expect(response.statusCode).toBe(400);
    });
});

describe("Login", () => {
    test("logs in with correct credentials and returns a JWT", async () => {
        await registerUser();

        const response = await loginUser();

        expect(response.statusCode).toBe(200);
        expect(typeof response.body.token).toBe("string");
        expect(response.body.user.email).toBe(validUser.email);
        expect(response.body.user.password).toBeUndefined();
    });

    test("email is not case sensitive", async () => {
        await registerUser();

        const response = await loginUser({ email: "TEST.USER@EXAMPLE.COM" });

        expect(response.statusCode).toBe(200);
    });

    test("rejects a wrong password", async () => {
        await registerUser();

        const response = await loginUser({ password: "wrong-password" });

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe("Invalid email or password");
    });

    test("rejects an unknown email with the same message", async () => {
        const response = await loginUser({ email: "nobody@example.com" });

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe("Invalid email or password");
    });

    test("rejects an injection object instead of an email", async () => {
        await registerUser();

        const response = await request(app)
            .post("/api/auth/login")
            .send({ email: { $ne: null }, password: validUser.password });

        expect(response.statusCode).toBe(400);
        expect(response.body.token).toBeUndefined();
    });
});

describe("Protected profile API", () => {
    test("rejects a request without a token", async () => {
        const response = await request(app).get("/api/auth/profile");

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe("No token provided");
    });

    test("rejects an invalid token", async () => {
        const response = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", "Bearer this.is.not-a-real-token");

        expect(response.statusCode).toBe(401);
        expect(response.body.code).toBe("TOKEN_INVALID");
    });

    test("rejects a wrong authorization format", async () => {
        const { token } = await createUserAndLogin();

        const response = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", `Token ${token}`);

        expect(response.statusCode).toBe(401);
    });

    test("rejects a token signed with a different secret", async () => {
        const { user } = await createUserAndLogin();
        const forged = jwt.sign({ id: user.id, role: "admin" }, "some-other-secret");

        const response = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", `Bearer ${forged}`);

        expect(response.statusCode).toBe(401);
    });

    test("rejects an expired token with code TOKEN_EXPIRED", async () => {
        const { user } = await createUserAndLogin();
        const expired = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: -10 }
        );

        const response = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", `Bearer ${expired}`);

        expect(response.statusCode).toBe(401);
        expect(response.body.code).toBe("TOKEN_EXPIRED");
    });

    test("returns the profile for a valid token (without the password)", async () => {
        const { token } = await createUserAndLogin();

        const response = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.user.email).toBe(validUser.email);
        expect(response.body.user.name).toBe(validUser.name);
        expect(response.body.user.password).toBeUndefined();
    });

    test("rejects a valid token whose user was deleted", async () => {
        const { token } = await createUserAndLogin();
        await User.deleteOne({ email: validUser.email });

        const response = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(401);
    });

    test("lets the user change their own name", async () => {
        const { token } = await createUserAndLogin();

        const response = await request(app)
            .put("/api/auth/profile")
            .set("Authorization", `Bearer ${token}`)
            .send({ name: "New Name" });

        expect(response.statusCode).toBe(200);
        expect(response.body.user.name).toBe("New Name");
    });

    test("does not let the user change their own role", async () => {
        const { token } = await createUserAndLogin();

        await request(app)
            .put("/api/auth/profile")
            .set("Authorization", `Bearer ${token}`)
            .send({ name: "Same Person", role: "admin" });

        const saved = await User.findOne({ email: validUser.email });
        expect(saved.role).toBe("passenger");
    });
});

describe("Role based access", () => {
    test("blocks a passenger from the admin route", async () => {
        const { token } = await createUserAndLogin();

        const response = await request(app)
            .get("/api/auth/admin")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(403);
    });

    test("allows an admin to use the admin route", async () => {
        const { token } = await createUserAndLogin({ role: "admin" });

        const response = await request(app)
            .get("/api/auth/admin")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.message).toBe("Welcome Admin");
    });

    test("an admin who is demoted loses access immediately", async () => {
        const { token } = await createUserAndLogin({ role: "admin" });
        await User.updateOne({ email: validUser.email }, { role: "passenger" });

        const response = await request(app)
            .get("/api/auth/admin")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(403);
    });

    test("admin route without a token is rejected", async () => {
        const response = await request(app).get("/api/auth/admin");
        expect(response.statusCode).toBe(401);
    });
});
