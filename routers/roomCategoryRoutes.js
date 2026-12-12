
import express from "express";

import {
    getAllRoomCategories,
    getRoomCategoryDetails,
    deleteRoomCategory
} from "../controllers/roomCategoryController.js";

const router = express.Router();

// All room categories
router.get("/", getAllRoomCategories);

// Category details
router.get("/details/:categoryName", getRoomCategoryDetails);

// Delete category
router.post("/delete/:categoryName", deleteRoomCategory);

export default router;
