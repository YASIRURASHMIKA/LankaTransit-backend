import mongoose from "mongoose";

// A bus route (for example 138: Colombo -> Maharagama).
// This only stores route INFORMATION. It does not store live bus positions.
const routeSchema = new mongoose.Schema(
    {
        routeNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true,
            maxlength: 10
        },

        origin: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80
        },

        destination: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80
        },

        // Names of bus stops in order, for example ["Fort", "Pettah", "Borella"]
        stops: {
            type: [String],
            default: []
        },

        description: {
            type: String,
            trim: true,
            maxlength: 300,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const Route = mongoose.model("Route", routeSchema);

export default Route;
