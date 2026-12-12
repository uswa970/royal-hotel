
import mongoose from "mongoose";
import FoodItem from "../models/FoodItem.js";
import RoomServiceRequest from "../models/RoomServiceRequest.js";

// Normalize items received from the HTML form.
function getSelectedItems(body) {
    let items = body?.items || [];

    if (!Array.isArray(items)) {
        items = Object.values(items);
    }

    return items.filter(item =>
        item &&
        typeof item === "object" &&
        mongoose.isValidObjectId(item.foodItemId)
    );
}

// Validate and prepare selected food items using database prices.
async function prepareOrderItems(selectedItems) {
    const orderItems = [];

    for (const selected of selectedItems) {

        const quantity = Number(selected.quantity);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
            throw new Error("Quantity must be between 1 and 20.");
        }

        const food = await FoodItem.findOne({
            _id: selected.foodItemId,
            status: "Available"
        });

        if (!food) {
            throw new Error("A selected food item is unavailable. Please return to the menu.");
        }

        const unitPrice = Number(food.price);

        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
            throw new Error("Invalid food item price.");
        }

        orderItems.push({
            foodItem: food._id,
            itemName: food.itemName,
            quantity,
            unitPrice,
            totalPrice: unitPrice * quantity
        });
    }

    return orderItems;
}

// Room Service Home
export const getRoomServiceHome = (req, res) => {
    res.render("user/roomService/index", {
        title: "Room Service | Royal Hotel"
    });
};

// Food Menu
export const getRoomServiceMenu = async (req, res) => {
    try {
        const foodItems = await FoodItem.find({
            status: "Available"
        }).sort({ createdAt: -1 });

        res.render("user/roomService/menu", {
            title: "Room Service Menu | Royal Hotel",
            foodItems,
            error: req.query.error || "",
            success: req.query.success || ""
        });

    } catch (error) {
        console.error("Room Service Menu Error:", error);
        res.status(500).send("Unable to load Room Service Menu.");
    }
};

// Checkout Page
export const goToRoomServiceCheckout = async (req, res) => {
    try {
        const selectedItems = getSelectedItems(req.body);

        if (!selectedItems.length) {
            return res.redirect(
                "/user/room-service/menu?error=" +
                encodeURIComponent("Please select at least one food item.")
            );
        }

        const orderItems = await prepareOrderItems(selectedItems);

        const checkoutItems = orderItems.map(item => ({
            foodItemId: item.foodItem.toString(),
            itemName: item.itemName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice
        }));

        const totalAmount = checkoutItems.reduce(
            (sum, item) => sum + item.totalPrice,
            0
        );

        return res.render("user/roomService/checkout", {
            title: "Room Service Checkout | Royal Hotel",
            checkoutItems,
            totalAmount
        });

    } catch (error) {
        console.error("Room Service Checkout Error:", error);

        return res.redirect(
            "/user/room-service/menu?error=" +
            encodeURIComponent(error.message || "Unable to open checkout.")
        );
    }
};

// Place Order
export const placeRoomServiceOrder = async (req, res) => {
    try {
        const {
            guestName,
            roomNumber,
            guestPhone,
            specialRequest
        } = req.body;

        const selectedItems = getSelectedItems(req.body);

        // Validate guest details.
        if (
            !guestName?.trim() ||
            !roomNumber?.trim() ||
            !guestPhone?.trim()
        ) {
            return res.status(400).send(
                "Please complete all required guest details."
            );
        }

        // Validate selected food items.
        if (!selectedItems.length) {
            return res.redirect(
                "/user/room-service/menu?error=" +
                encodeURIComponent("Your order is empty. Please select food items first.")
            );
        }

        // Fetch current food details and prices from MongoDB.
        const orderItems = await prepareOrderItems(selectedItems);

        const totalAmount = orderItems.reduce(
            (sum, item) => sum + item.totalPrice,
            0
        );

        // Save order.
        const order = await RoomServiceRequest.create({
            guestName: guestName.trim(),
            roomNumber: roomNumber.trim(),
            guestPhone: guestPhone.trim(),
            items: orderItems,
            specialRequest: specialRequest?.trim() || "",
            totalAmount,
            requestStatus: "Pending"
        });

        return res.redirect(
            `/user/room-service/confirmation/${order._id}`
        );

    } catch (error) {
        console.error("Place Room Service Order Error:", error);

        return res.status(400).send(
            error.message || "Unable to place your order. Please try again."
        );
    }
};

// Confirmation Page
export const getRoomServiceConfirmation = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).send("Order not found.");
        }

        const order = await RoomServiceRequest.findById(req.params.id);

        if (!order) {
            return res.status(404).send("Order not found.");
        }

        return res.render("user/roomService/confirmation", {
            title: "Order Confirmation | Royal Hotel",
            order
        });

    } catch (error) {
        console.error("Room Service Confirmation Error:", error);
        res.status(500).send("Unable to load order confirmation.");
    }
};
