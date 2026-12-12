
import mongoose from "mongoose";

const orderedItemSchema = new mongoose.Schema({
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
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    subtotal: {
        type: Number,
        required: true,
        min: 0
    }
}, { _id: false });

const foodOrderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        unique: true,
        index: true
    },

    customerName: {
        type: String,
        required: true,
        trim: true
    },

    phone: {
        type: String,
        required: true,
        trim: true
    },

    orderType: {
        type: String,
        enum: ["Room", "Takeaway", "Restaurant"],
        default: "Room",
        required: true
    },

    roomNumber: {
        type: String,
        trim: true,
        default: ""
    },

    items: {
        type: [orderedItemSchema],
        required: true,
        validate: {
            validator: items => Array.isArray(items) && items.length > 0,
            message: "At least one food item is required."
        }
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    notes: {
        type: String,
        trim: true,
        default: ""
    },

    status: {
        type: String,
        enum: [
            "Pending",
            "Confirmed",
            "Preparing",
            "Ready",
            "Delivered",
            "Cancelled"
        ],
        default: "Pending"
    },

    orderedAt: {
        type: Date,
        default: Date.now
    }

}, {
    timestamps: true,
    collection: "foodorders"
});

foodOrderSchema.pre("validate", async function () {
    if (!this.orderNumber && this.isNew) {
        this.orderNumber =
            `RH-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    }
});

const FoodOrder = mongoose.models.FoodOrder ||
    mongoose.model("FoodOrder", foodOrderSchema);

export default FoodOrder;
