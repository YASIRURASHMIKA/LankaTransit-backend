import request from "supertest";
import app from "../../app.js";
import User from "../../models/User.js";

export const validUser = {
    name: "Test User",
    email: "test.user@example.com",
    password: "password123"
};

export const registerUser = (overrides = {}) =>
    request(app)
        .post("/api/auth/register")
        .send({ ...validUser, ...overrides });

export const loginUser = (overrides = {}) =>
    request(app)
        .post("/api/auth/login")
        .send({
            email: validUser.email,
            password: validUser.password,
            ...overrides
        });

// Registers a user (optionally promoting them to another role directly in the
// TEST database), logs in, and returns the token and user.
export const createUserAndLogin = async ({ role, ...overrides } = {}) => {
    const user = { ...validUser, ...overrides };

    await registerUser(user);

    if (role) {
        await User.updateOne({ email: user.email.toLowerCase() }, { role });
    }

    const response = await loginUser({
        email: user.email,
        password: user.password
    });

    return { token: response.body.token, user: response.body.user };
};
