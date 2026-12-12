
import mongoose from "mongoose";

const roomServiceRequestSchema = new mongoose.Schema(
    {
        roomNumber: {
            type: String,
            required: true,
            trim: true
        },

        guestName: {
            type: String,
            required: true,
            trim: true
        },

        guestPhone: {
            type: String,
            required: true,
            trim: true
        },

        foodItem: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FoodItem",
            required: true
        },

        itemName: {
            type: String,
            required: true,
            trim: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
            default: 1
        },

        unitPrice: {
            type: Number,
            required: true,
            min: 0
        },

        totalPrice: {
            type: Number,
            required: true,
            min: 0
        },

        specialRequest: {
            type: String,
            trim: true,
            default: ""
        },

        requestStatus: {
            type: String,
            enum: [
                "Pending",
                "Preparing",
                "Delivered",
                "Cancelled"
            ],
            default: "Pending"
        }
    },
    {
        timestamps: true,
        collection: "roomservicerequests"
    }
);

const RoomServiceRequest = mongoose.model(
    "RoomServiceRequest",
    roomServiceRequestSchema
);

export default RoomServiceRequest;
