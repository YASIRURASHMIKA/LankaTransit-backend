import mongoose from "mongoose";
import Route from "../models/Route.js";
import { isString, escapeRegex } from "../utils/validators.js";

const serverError = (res, error) => {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
};

// Checks and cleans the body of a create/update request.
// Returns { error } or { data }.
const parseRouteBody = (body = {}) => {
    const { routeNumber, origin, destination, stops, description } = body;

    if (!routeNumber || !origin || !destination) {
        return { error: "Please provide routeNumber, origin and destination" };
    }

    if (!isString(routeNumber) || !isString(origin) || !isString(destination)) {
        return { error: "routeNumber, origin and destination must be text" };
    }

    if (description !== undefined && !isString(description)) {
        return { error: "description must be text" };
    }

    let cleanStops = [];

    if (stops !== undefined) {
        if (!Array.isArray(stops) || stops.length > 50 ||
            !stops.every((stop) => isString(stop) && stop.trim().length > 0 && stop.trim().length <= 80)) {
            return { error: "stops must be a list of up to 50 stop names" };
        }
        cleanStops = stops.map((stop) => stop.trim());
    }

    const data = {
        routeNumber: routeNumber.trim(),
        origin: origin.trim(),
        destination: destination.trim(),
        stops: cleanStops,
        description: description ? description.trim() : ""
    };

    if (!data.routeNumber || !data.origin || !data.destination) {
        return { error: "routeNumber, origin and destination cannot be empty" };
    }

    if (data.routeNumber.length > 10 || data.origin.length > 80 ||
        data.destination.length > 80 || data.description.length > 300) {
        return { error: "One of the fields is too long" };
    }

    return { data };
};

// GET /api/routes?q=138   (public: anyone can read route information)
export const listRoutes = async (req, res) => {
    try {
        const filter = {};
        const { q } = req.query;

        if (q !== undefined) {
            if (!isString(q) || q.length > 50) {
                return res.status(400).json({ message: "Invalid search text" });
            }

            if (q.trim()) {
                const pattern = new RegExp(escapeRegex(q.trim()), "i");
                filter.$or = [
                    { routeNumber: pattern },
                    { origin: pattern },
                    { destination: pattern }
                ];
            }
        }

        const routes = await Route.find(filter).sort({ routeNumber: 1 }).limit(200);

        return res.status(200).json({ count: routes.length, routes });

    } catch (error) {
        return serverError(res, error);
    }
};

// GET /api/routes/:id
export const getRoute = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid route id" });
        }

        const route = await Route.findById(req.params.id);

        if (!route) {
            return res.status(404).json({ message: "Route not found" });
        }

        return res.status(200).json({ route });

    } catch (error) {
        return serverError(res, error);
    }
};

// POST /api/routes   (admin only)
export const createRoute = async (req, res) => {
    try {
        const { error, data } = parseRouteBody(req.body);

        if (error) {
            return res.status(400).json({ message: error });
        }

        const route = await Route.create(data);

        return res.status(201).json({
            message: "Route created successfully",
            route
        });

    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({ message: "Route number already exists" });
        }
        return serverError(res, error);
    }
};

// PUT /api/routes/:id   (admin only)
export const updateRoute = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid route id" });
        }

        const { error, data } = parseRouteBody(req.body);

        if (error) {
            return res.status(400).json({ message: error });
        }

        const route = await Route.findByIdAndUpdate(req.params.id, data, {
            new: true,
            runValidators: true
        });

        if (!route) {
            return res.status(404).json({ message: "Route not found" });
        }

        return res.status(200).json({
            message: "Route updated successfully",
            route
        });

    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({ message: "Route number already exists" });
        }
        return serverError(res, error);
    }
};

// DELETE /api/routes/:id   (admin only)
export const deleteRoute = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid route id" });
        }

        const route = await Route.findByIdAndDelete(req.params.id);

        if (!route) {
            return res.status(404).json({ message: "Route not found" });
        }

        return res.status(200).json({ message: "Route deleted successfully" });

    } catch (error) {
        return serverError(res, error);
    }
};
