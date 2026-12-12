import mongoose from "mongoose";

// Room Service Order Items
const roomServiceItemSchema = new mongoose.Schema(
    {
        foodItem: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FoodItem",
            required: [true, "Food item is required"]
        },

        itemName: {
            type: String,
            required: [true, "Food item name is required"],
            trim: true
        },

        quantity: {
            type: Number,
            required: [true, "Quantity is required"],
            min: [1, "Quantity must be at least 1"]
        },

        unitPrice: {
            type: Number,
            required: [true, "Unit price is required"],
            min: [0, "Price cannot be negative"]
        },

        totalPrice: {
            type: Number,
            required: [true, "Total price is required"],
            min: [0, "Total price cannot be negative"]
        }
    },
    {
        _id: false
    }
);

// Room Service Request Schema
const roomServiceRequestSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        guestName: {
            type: String,
            required: [true, "Guest name is required"],
            trim: true
        },

        roomNumber: {
            type: String,
            required: [true, "Room number is required"],
            trim: true
        },

        guestPhone: {
            type: String,
            required: [true, "Guest phone is required"],
            trim: true
        },

        items: {
            type: [roomServiceItemSchema],
            required: true,
            validate: {
                validator: function (value) {
                    return Array.isArray(value) && value.length > 0;
                },
                message: "At least one food item is required."
            }
        },

        specialRequest: {
            type: String,
            trim: true,
            default: ""
        },

        totalAmount: {
            type: Number,
            required: [true, "Total amount is required"],
            min: [0, "Total amount cannot be negative"]
        },

        requestStatus: {
            type: String,
            enum: [
                "Pending",
                "Confirmed",
                "Preparing",
                "Ready",
                "Out for Delivery",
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

// Automatically generate order number
roomServiceRequestSchema.pre("validate", function () {
    if (!this.orderNumber) {
        this.orderNumber =
            "RS-" +
            Date.now() +
            "-" +
            Math.floor(1000 + Math.random() * 9000);
    }
});

// Prevent model recompilation errors
const RoomServiceRequest =
    mongoose.models.RoomServiceRequest ||
    mongoose.model("RoomServiceRequest", roomServiceRequestSchema);

export default RoomServiceRequest;