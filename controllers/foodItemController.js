
import mongoose from "mongoose";
import FoodItem from "../models/FoodItem.js";
import FoodCategory from "../models/FoodCategory.js";

const BASE_URL = "/admin/food-items";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const getFormData = (body) => ({
    itemName: body.itemName?.trim(),
    category: body.category,
    description: body.description?.trim() || "",
    price: Number(body.price),
    imageUrl: body.imageUrl?.trim() || "",
    preparationTime: Number(body.preparationTime || 15),
    status: body.status || "Available"
});

// GET ALL FOOD ITEMS
export const getAllFoodItems = async (req, res) => {
    try {
        const items = await FoodItem.find()
            .populate("category", "categoryName")
            .sort({ createdAt: -1 });

        const totalItems = items.length;
        const availableItems = items.filter(
            item => item.status === "Available"
        ).length;
        const unavailableItems = totalItems - availableItems;

        res.render("admin/foodItems/index", {
            title: "Food Items | Royal Hotel",
            items,
            totalItems,
            availableItems,
            unavailableItems,
            error: req.query.error || "",
            success: req.query.success || ""
        });
    } catch (error) {
        console.error("Food Items Error:", error);
        res.status(500).send("Unable to load food items.");
    }
};

// SHOW ADD FORM
export const showAddFoodItem = async (req, res) => {
    try {
        const categories = await FoodCategory.find({
            status: "Active"
        }).sort({ categoryName: 1 });

        res.render("admin/foodItems/add", {
            title: "Add Food Item | Royal Hotel",
            categories,
            error: ""
        });
    } catch (error) {
        console.error("Add Food Item Page Error:", error);
        res.status(500).send("Unable to open add food item page.");
    }
};

// CREATE FOOD ITEM
export const createFoodItem = async (req, res) => {
    try {
        const data = getFormData(req.body);

        if (!data.itemName || !data.category || !Number.isFinite(data.price)) {
            return res.redirect(
                `${BASE_URL}/add?error=Please fill all required fields`
            );
        }

        if (!isValidId(data.category)) {
            return res.redirect(
                `${BASE_URL}/add?error=Invalid food category`
            );
        }

        const categoryExists = await FoodCategory.findById(data.category);

        if (!categoryExists) {
            return res.redirect(
                `${BASE_URL}/add?error=Food category not found`
            );
        }

        await FoodItem.create(data);

        res.redirect(`${BASE_URL}?success=Food item added successfully`);
    } catch (error) {
        console.error("Create Food Item Error:", error);

        res.redirect(
            `${BASE_URL}/add?error=${encodeURIComponent(error.message)}`
        );
    }
};

// SHOW FOOD ITEM DETAILS
export const getFoodItemDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid food item ID`);
        }

        const item = await FoodItem.findById(id)
            .populate("category", "categoryName");

        if (!item) {
            return res.redirect(`${BASE_URL}?error=Food item not found`);
        }

        res.render("admin/foodItems/detail", {
            title: "Food Item Details | Royal Hotel",
            item
        });
    } catch (error) {
        console.error("Food Item Details Error:", error);
        res.status(500).send("Unable to load food item details.");
    }
};

// SHOW EDIT FORM
export const showEditFoodItem = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid food item ID`);
        }

        const item = await FoodItem.findById(id);

        if (!item) {
            return res.redirect(`${BASE_URL}?error=Food item not found`);
        }

        const categories = await FoodCategory.find({
            status: "Active"
        }).sort({ categoryName: 1 });

        res.render("admin/foodItems/edit", {
            title: "Edit Food Item | Royal Hotel",
            item,
            categories,
            error: ""
        });
    } catch (error) {
        console.error("Edit Food Item Page Error:", error);
        res.status(500).send("Unable to open edit food item page.");
    }
};

// UPDATE FOOD ITEM
export const updateFoodItem = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid food item ID`);
        }

        const data = getFormData(req.body);

        if (!data.itemName || !data.category || !Number.isFinite(data.price)) {
            return res.redirect(
                `${BASE_URL}/${id}/edit?error=Please fill all required fields`
            );
        }

        if (!isValidId(data.category)) {
            return res.redirect(
                `${BASE_URL}/${id}/edit?error=Invalid food category`
            );
        }

        const categoryExists = await FoodCategory.findById(data.category);

        if (!categoryExists) {
            return res.redirect(
                `${BASE_URL}/${id}/edit?error=Food category not found`
            );
        }

        const item = await FoodItem.findByIdAndUpdate(
            id,
            data,
            {
                new: true,
                runValidators: true
            }
        );

        if (!item) {
            return res.redirect(`${BASE_URL}?error=Food item not found`);
        }

        res.redirect(`${BASE_URL}?success=Food item updated successfully`);
    } catch (error) {
        console.error("Update Food Item Error:", error);

        res.redirect(
            `${BASE_URL}?error=${encodeURIComponent(error.message)}`
        );
    }
};

// DELETE FOOD ITEM
export const deleteFoodItem = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid food item ID`);
        }

        const item = await FoodItem.findByIdAndDelete(id);

        if (!item) {
            return res.redirect(`${BASE_URL}?error=Food item not found`);
        }

        res.redirect(`${BASE_URL}?success=Food item deleted successfully`);
    } catch (error) {
        console.error("Delete Food Item Error:", error);
        res.redirect(`${BASE_URL}?error=Unable to delete food item`);
    }
};
