
import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
    {
        roomNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        roomType: {
            type: String,
            enum: [
                "Standard",
                "Deluxe",
                "Executive",
                "Suite",
                "Presidential"
            ],
            required: true
        },

        floor: {
            type: Number,
            required: true,
            min: 0
        },

        pricePerNight: {
            type: Number,
            required: true,
            min: 0
        },

        capacity: {
            type: Number,
            required: true,
            min: 1
        },

        bedType: {
            type: String,
            enum: [
                "Single",
                "Double",
                "Queen",
                "King",
                "Twin"
            ],
            default: "Double"
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        amenities: {
            type: [String],
            default: []
        },

        imageUrl: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: [
                "Available",
                "Occupied",
                "Reserved",
                "Maintenance"
            ],
            default: "Available"
        }
    },
    {
        timestamps: true,
        collection: "rooms"
    }
);

const Room =
    mongoose.models.Room ||
    mongoose.model("Room", roomSchema);

export default Room;
