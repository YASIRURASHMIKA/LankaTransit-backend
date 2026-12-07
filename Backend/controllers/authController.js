import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
    isString,
    normalizeEmail,
    isValidEmail,
    isValidPassword,
    isValidName
} from "../utils/validators.js";

// Only these fields are ever sent to the frontend (never the password hash).
const publicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
});

const serverError = (res, error) => {
    // The real error is written to the server log only.
    // The browser just receives a generic message.
    console.error(error);
    return res.status(500).json({ message: "Server error" });
};

export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password"
            });
        }

        // Stops attacks such as { "email": { "$ne": null } }
        if (!isString(name) || !isString(email) || !isString(password)) {
            return res.status(400).json({
                message: "Name, email and password must be text"
            });
        }

        if (!isValidName(name)) {
            return res.status(400).json({
                message: "Name must be between 2 and 60 characters"
            });
        }

        const cleanEmail = normalizeEmail(email);

        if (!isValidEmail(cleanEmail)) {
            return res.status(400).json({
                message: "Please provide a valid email address"
            });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long (maximum 72)"
            });
        }

        const existingUser = await User.findOne({ email: cleanEmail });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // NOTE: "role" is never read from the request, so nobody can
        // register themselves as an admin.
        const user = await User.create({
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: publicUser(user)
        });

    } catch (error) {
        // 11000 = MongoDB "duplicate key" (two people registering at the same moment)
        if (error?.code === 11000) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        return serverError(res, error);
    }
};


export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        if (!isString(email) || !isString(password)) {
            return res.status(400).json({
                message: "Email and password must be text"
            });
        }

        const user = await User.findOne({ email: normalizeEmail(email) });

        // The same message is used for "no such user" and "wrong password",
        // so an attacker cannot find out which emails are registered.
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d", algorithm: "HS256" }
        );

        return res.status(200).json({
            message: "Login successful",
            token: token,
            user: publicUser(user)
        });

    } catch (error) {
        return serverError(res, error);
    }
};


// GET /api/auth/profile
// The protect middleware has already loaded the user from MongoDB into req.user.
export const getProfile = (req, res) => {
    return res.status(200).json({
        message: "Profile retrieved successfully",
        user: req.user
    });
};


// PUT /api/auth/profile  (the user can change their own name)
export const updateProfile = async (req, res) => {
    try {
        const { name } = req.body || {};

        if (!name || !isString(name)) {
            return res.status(400).json({
                message: "Please provide a name"
            });
        }

        if (!isValidName(name)) {
            return res.status(400).json({
                message: "Name must be between 2 and 60 characters"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name: name.trim() },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            message: "Profile updated successfully",
            user: publicUser(user)
        });

    } catch (error) {
        return serverError(res, error);
    }
};
