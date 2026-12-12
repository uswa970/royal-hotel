import express from "express";

import {
    createFoodOrder,
    getAllFoodOrders,
    updateFoodOrderStatus,
    deleteFoodOrder
} from "../controllers/foodOrderController.js";

const router = express.Router();

// Customer food order submit
router.post("/food-orders", createFoodOrder);

// Admin Food Orders — dono URLs support honge
router.get("/admin/orders", getAllFoodOrders);
router.get("/admin/food-orders", getAllFoodOrders);

// Update order status
router.post("/admin/food-orders/:id/status", updateFoodOrderStatus);

// Delete order
router.post("/admin/food-orders/:id/delete", deleteFoodOrder);

export default router;