
import mongoose from "mongoose";

const foodItemSchema = new mongoose.Schema(
    {
        itemName: {
            type: String,
            required: [true, "Food item name is required"],
            trim: true
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FoodCategory",
            required: [true, "Please select a food category"]
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        price: {
            type: Number,
            required: [true, "Food item price is required"],
            min: [0, "Price cannot be negative"]
        },

        imageUrl: {
            type: String,
            trim: true,
            default: ""
        },

        preparationTime: {
            type: Number,
            min: [0, "Preparation time cannot be negative"],
            default: 15
        },

        status: {
            type: String,
            enum: ["Available", "Unavailable"],
            default: "Available"
        }
    },
    {
        timestamps: true,
        collection: "fooditems"
    }
);

const FoodItem = mongoose.models.FoodItem ||
    mongoose.model("FoodItem", foodItemSchema);

export default FoodItem;
