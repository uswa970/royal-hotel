
import mongoose from "mongoose";

const foodCategorySchema = new mongoose.Schema(
    {
        categoryName: {
            type: String,
            required: [true, "Category name is required"],
            trim: true,
            unique: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

const FoodCategory = mongoose.models.FoodCategory ||
    mongoose.model("FoodCategory", foodCategorySchema);

export default FoodCategory;
