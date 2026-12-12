
import mongoose from "mongoose";
import FoodItem from "../models/FoodItem.js";
import FoodCategory from "../models/FoodCategory.js";

// USER: Show all available food items and categories
export const getUserFood = async (req, res) => {
    try {
        const categories = await FoodCategory.find({
            status: "Active"
        }).sort({ categoryName: 1 }).lean();

        const categoryIds = categories.map(category => category._id);

        const foodItems = await FoodItem.find({
            status: "Available",
            category: { $in: categoryIds }
        })
            .populate("category", "categoryName")
            .sort({ createdAt: -1 })
            .lean();

        return res.render("user/food/index", {
            title: "Food Menu | Royal Hotel",
            categories,
            foodItems,
            foods: foodItems,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("User Food Error:", error);
        return res.status(500).send("Unable to load food menu.");
    }
};


// USER: Show food items of a selected category
export const getUserFoodCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.redirect(
                "/user/food?error=Invalid%20category"
            );
        }

        const category = await FoodCategory.findOne({
            _id: id,
            status: "Active"
        }).lean();

        if (!category) {
            return res.redirect(
                "/user/food?error=Category%20not%20found"
            );
        }

        const categories = await FoodCategory.find({
            status: "Active"
        }).sort({ categoryName: 1 }).lean();

        const foodItems = await FoodItem.find({
            category: category._id,
            status: "Available"
        })
            .populate("category", "categoryName")
            .sort({ createdAt: -1 })
            .lean();

        return res.render("user/food/category", {
            title: `${category.categoryName} | Royal Hotel`,
            category,
            categories,
            foodItems,
            foods: foodItems,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("User Food Category Error:", error);
        return res.status(500).send("Unable to load food category.");
    }
};


// USER: Show single food item details
export const getUserFoodDetail = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.redirect(
                "/user/food?error=Invalid%20food%20item"
            );
        }

        const food = await FoodItem.findOne({
            _id: id,
            status: "Available"
        })
            .populate("category", "categoryName status")
            .lean();

        if (!food || !food.category || food.category.status !== "Active") {
            return res.redirect(
                "/user/food?error=Food%20item%20not%20available"
            );
        }

        return res.render("user/food/detail", {
            title: `${food.itemName} | Royal Hotel`,
            food,
            foodItem: food,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("User Food Detail Error:", error);
        return res.status(500).send("Unable to load food details.");
    }
};
