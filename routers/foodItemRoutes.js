
import express from "express";

import {
    getAllFoodItems,
    showAddFoodItem,
    createFoodItem,
    getFoodItemDetails,
    showEditFoodItem,
    updateFoodItem,
    deleteFoodItem
} from "../controllers/foodItemController.js";

const router = express.Router();

router.get("/", getAllFoodItems);

router.get("/add", showAddFoodItem);
router.post("/add", createFoodItem);

router.get("/:id/edit", showEditFoodItem);
router.post("/:id/edit", updateFoodItem);

router.get("/:id", getFoodItemDetails);
router.post("/:id/delete", deleteFoodItem);

export default router;
