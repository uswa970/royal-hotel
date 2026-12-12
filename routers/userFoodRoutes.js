
import express from "express";

import {
    getUserFood,
    getUserFoodCategory,
    getUserFoodDetail
} from "../controllers/userFoodController.js";

const router = express.Router();

// USER FOOD MENU
router.get("/user/food", getUserFood);

// USER FOOD CATEGORY
router.get("/user/food/category/:id", getUserFoodCategory);

// USER FOOD DETAILS
router.get("/user/food/:id", getUserFoodDetail);

export default router;
