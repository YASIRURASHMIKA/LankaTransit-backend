import express from "express";

import {
    listRoutes,
    getRoute,
    createRoute,
    updateRoute,
    deleteRoute
} from "../controllers/routeController.js";

import {
    protect,
    authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Anyone can read route information
router.get("/", listRoutes);
router.get("/:id", getRoute);

// Only admins can change it
router.post("/", protect, authorizeRoles("admin"), createRoute);
router.put("/:id", protect, authorizeRoles("admin"), updateRoute);
router.delete("/:id", protect, authorizeRoles("admin"), deleteRoute);

export default router;
