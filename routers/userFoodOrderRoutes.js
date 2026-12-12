
import express from "express";

import {
    getFoodOrderHome,
    addToFoodCart,
    getFoodCart,
    updateFoodCart,
    removeFoodFromCart,
    getFoodCheckout,
    placeFoodOrder,
    getFoodOrderConfirmation,
    getMyFoodOrders,
    findMyFoodOrdersByPhone,
    getFoodOrderDetail
} from "../controllers/userFoodOrderController.js";

const router = express.Router();

// Food Orders Home
router.get("/user/food-orders", getFoodOrderHome);

// Cart
router.post("/user/food-orders/add/:id", addToFoodCart);
router.get("/user/food-orders/cart", getFoodCart);
router.post("/user/food-orders/cart/update/:id", updateFoodCart);
router.post("/user/food-orders/cart/remove/:id", removeFoodFromCart);

// Checkout
router.get("/user/food-orders/checkout", getFoodCheckout);
router.post("/user/food-orders/checkout", placeFoodOrder);

// Confirmation
router.get(
    "/user/food-orders/confirmation/:id",
    getFoodOrderConfirmation
);

// My Orders
router.get("/user/food-orders/my-order", getMyFoodOrders);
router.post("/user/food-orders/my-order", findMyFoodOrdersByPhone);

// Order Details
router.get("/user/food-orders/detail/:id", getFoodOrderDetail);

export default router;
