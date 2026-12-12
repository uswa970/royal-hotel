
import mongoose from "mongoose";
import FoodOrder from "../models/FoodOrder.js";
import FoodItem from "../models/FoodItem.js";

const ADMIN_URL = "/admin/food-orders";

// USER: PLACE FOOD ORDER
export const createFoodOrder = async (req, res) => {
    try {
        const {
            customerName,
            phone,
            orderType,
            roomNumber,
            notes
        } = req.body;

        let items = req.body.items;

        if (typeof items === "string") {
            items = JSON.parse(items);
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).send("Please select at least one food item.");
        }

        if (!customerName?.trim() || !phone?.trim()) {
            return res.status(400).send("Customer name and phone are required.");
        }

        if (orderType === "Room" && !roomNumber?.trim()) {
            return res.status(400).send("Room number is required for room orders.");
        }

        const orderItems = [];
        let totalAmount = 0;

        for (const selectedItem of items) {
            const { foodItemId, quantity } = selectedItem;

            if (!mongoose.Types.ObjectId.isValid(foodItemId)) {
                return res.status(400).send("Invalid food item.");
            }

            const qty = Number(quantity);

            if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
                return res.status(400).send("Invalid food quantity.");
            }

            const food = await FoodItem.findById(foodItemId);

            if (!food || food.status !== "Available") {
                return res.status(400).send("A selected food item is unavailable.");
            }

            const price = Number(food.price);
            const subtotal = price * qty;

            orderItems.push({
                foodItem: food._id,
                itemName: food.itemName,
                price,
                quantity: qty,
                subtotal
            });

            totalAmount += subtotal;
        }

        const order = await FoodOrder.create({
            customerName: customerName.trim(),
            phone: phone.trim(),
            orderType: orderType || "Room",
            roomNumber: roomNumber?.trim() || "",
            items: orderItems,
            totalAmount,
            notes: notes?.trim() || ""
        });

        return res.status(201).json({
            success: true,
            message: "Food order placed successfully.",
            orderNumber: order.orderNumber,
            totalAmount: order.totalAmount
        });

    } catch (error) {
        console.error("Create Food Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to place food order."
        });
    }
};


// ADMIN: FOOD ORDERS INDEX
export const getAllFoodOrders = async (req, res) => {
    try {
        const orders = await FoodOrder.find()
            .sort({ orderedAt: -1 })
            .lean();

        const totalOrders = orders.length;

        const pendingOrders = orders.filter(
            order => order.status === "Pending"
        ).length;

        const completedOrders = orders.filter(
            order => order.status === "Delivered"
        ).length;

        const totalRevenue = orders
            .filter(order => order.status !== "Cancelled")
            .reduce((sum, order) => sum + order.totalAmount, 0);

        return res.render("admin/foodOrders/index", {
            title: "Food Orders | Royal Hotel",
            orders,
            totalOrders,
            pendingOrders,
            completedOrders,
            totalRevenue,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get Food Orders Error:", error);
        return res.status(500).send("Unable to load food orders.");
    }
};


// ADMIN: UPDATE ORDER STATUS
export const updateFoodOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Preparing",
            "Ready",
            "Delivered",
            "Cancelled"
        ];

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.redirect(`${ADMIN_URL}?error=Invalid order ID`);
        }

        if (!allowedStatuses.includes(status)) {
            return res.redirect(`${ADMIN_URL}?error=Invalid order status`);
        }

        const order = await FoodOrder.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.redirect(`${ADMIN_URL}?error=Order not found`);
        }

        return res.redirect(
            `${ADMIN_URL}?success=Order status updated successfully`
        );

    } catch (error) {
        console.error("Update Food Order Status Error:", error);
        return res.redirect(`${ADMIN_URL}?error=Unable to update order`);
    }
};


// ADMIN: DELETE ORDER
export const deleteFoodOrder = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.redirect(`${ADMIN_URL}?error=Invalid order ID`);
        }

        const order = await FoodOrder.findByIdAndDelete(id);

        if (!order) {
            return res.redirect(`${ADMIN_URL}?error=Order not found`);
        }

        return res.redirect(
            `${ADMIN_URL}?success=Order deleted successfully`
        );

    } catch (error) {
        console.error("Delete Food Order Error:", error);
        return res.redirect(`${ADMIN_URL}?error=Unable to delete order`);
    }
};
