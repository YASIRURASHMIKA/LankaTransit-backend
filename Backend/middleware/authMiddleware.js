import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Checks the JWT, then loads the user from MongoDB.
// Loading from the database means:
//   - a deleted user can no longer use an old token
//   - the role is always the CURRENT role, not the one stored inside the token
export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                message: "No token provided"
            });
        }

        const [scheme, token] = authHeader.split(" ");

        if (scheme !== "Bearer" || !token) {
            return res.status(401).json({
                message: "Invalid authorization format"
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not set");
            return res.status(500).json({ message: "Server error" });
        }

        let decoded;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET, {
                algorithms: ["HS256"]
            });
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                return res.status(401).json({
                    message: "Token expired. Please log in again.",
                    code: "TOKEN_EXPIRED"
                });
            }

            return res.status(401).json({
                message: "Invalid token",
                code: "TOKEN_INVALID"
            });
        }

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "User no longer exists",
                code: "TOKEN_INVALID"
            });
        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error" });
    }
};


// Use AFTER protect, for example: authorizeRoles("admin")
export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        next();
    };
};
