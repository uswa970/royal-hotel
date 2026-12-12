
import mongoose from "mongoose";
import FoodItem from "../models/FoodItem.js";
import FoodOrder from "../models/FoodOrder.js";

const CART_KEY = "royalHotelFoodCart";

const getCart = req => {
    if (!Array.isArray(req.session[CART_KEY])) {
        req.session[CART_KEY] = [];
    }

    return req.session[CART_KEY];
};

const getCartTotal = cart =>
    cart.reduce((total, item) =>
        total + (Number(item.price) * Number(item.quantity)), 0
    );

const renderCheckout = (req, res, error = null, statusCode = 200) => {
    const cart = getCart(req);

    return res.status(statusCode).render("user/foodOrders/checkout", {
        title: "Checkout | Royal Hotel",
        cart,
        total: getCartTotal(cart),
        error,
        success: null
    });
};

// ==========================================
// FOOD ORDERS HOME
// GET /user/food-orders
// ==========================================
export const getFoodOrderHome = (req, res) => {
    const cart = getCart(req);

    return res.render("user/foodOrders/index", {
        title: "Food Orders | Royal Hotel",
        cart,
        cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
        total: getCartTotal(cart)
    });
};

// ==========================================
// ADD FOOD ITEM TO CART
// POST /user/food-orders/add/:id
// ==========================================
export const addToFoodCart = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).send("Invalid food item ID.");
        }

        const food = await FoodItem.findById(id);

        if (!food) {
            return res.status(404).send("Food item not found.");
        }

        if (food.status && food.status !== "Available") {
            return res.status(400).send("This food item is not available.");
        }

        const cart = getCart(req);

        const existingItem = cart.find(
            item => String(item.foodItemId) === String(food._id)
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                foodItemId: String(food._id),
                itemName: food.itemName,
                price: Number(food.price),
                quantity: 1,
                imageUrl: food.imageUrl || ""
            });
        }

        await new Promise((resolve, reject) => {
            req.session.save(err => err ? reject(err) : resolve());
        });

        return res.redirect("/user/food-orders/cart");

    } catch (error) {
        console.error("Add Food To Cart Error:", error);
        return res.status(500).send("Unable to add food item to cart.");
    }
};

// ==========================================
// VIEW CART
// GET /user/food-orders/cart
// ==========================================
export const getFoodCart = (req, res) => {
    try {
        const cart = getCart(req);

        return res.render("user/foodOrders/cart", {
            title: "My Food Cart | Royal Hotel",
            cart,
            total: getCartTotal(cart)
        });

    } catch (error) {
        console.error("Food Cart Error:", error);
        return res.status(500).send("Unable to load food cart.");
    }
};

// ==========================================
// UPDATE CART QUANTITY
// POST /user/food-orders/cart/update/:id
// ==========================================
export const updateFoodCart = async (req, res) => {
    try {
        const { id } = req.params;
        const quantity = Number.parseInt(req.body.quantity, 10);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
            return res.status(400).send("Quantity must be between 1 and 50.");
        }

        const cart = getCart(req);

        const item = cart.find(
            product => String(product.foodItemId) === String(id)
        );

        if (!item) {
            return res.status(404).send("Cart item not found.");
        }

        item.quantity = quantity;

        await new Promise((resolve, reject) => {
            req.session.save(err => err ? reject(err) : resolve());
        });

        return res.redirect("/user/food-orders/cart");

    } catch (error) {
        console.error("Update Food Cart Error:", error);
        return res.status(500).send("Unable to update cart quantity.");
    }
};

// ==========================================
// REMOVE ITEM FROM CART
// POST /user/food-orders/cart/remove/:id
// ==========================================
export const removeFoodFromCart = async (req, res) => {
    try {
        const { id } = req.params;
        const cart = getCart(req);

        req.session[CART_KEY] = cart.filter(
            item => String(item.foodItemId) !== String(id)
        );

        await new Promise((resolve, reject) => {
            req.session.save(err => err ? reject(err) : resolve());
        });

        return res.redirect("/user/food-orders/cart");

    } catch (error) {
        console.error("Remove Food Cart Error:", error);
        return res.status(500).send("Unable to remove food item.");
    }
};

// ==========================================
// CHECKOUT PAGE
// GET /user/food-orders/checkout
// ==========================================
export const getFoodCheckout = (req, res) => {
    const cart = getCart(req);

    if (cart.length === 0) {
        return res.redirect("/user/food-orders/cart");
    }

    return renderCheckout(req, res);
};

// ==========================================
// PLACE FOOD ORDER
// POST /user/food-orders/checkout
// ==========================================
export const placeFoodOrder = async (req, res) => {
    try {
        const cart = getCart(req);

        if (cart.length === 0) {
            return res.redirect("/user/food-orders/cart");
        }

        const customerName = String(req.body.customerName || "").trim();
        const phone = String(req.body.phone || "").trim();
        const roomNumber = String(req.body.roomNumber || "").trim();
        const notes = String(
            req.body.notes || req.body.instructions || ""
        ).trim();

        const rawOrderType = String(req.body.orderType || "Room").trim();

        // Convert the visible checkout labels into model enum values.
        const orderTypeMap = {
            "Room": "Room",
            "Room Delivery": "Room",
            "Takeaway": "Takeaway",
            "Restaurant": "Restaurant",
            "Restaurant Dining": "Restaurant"
        };

        const orderType = orderTypeMap[rawOrderType];

        if (!customerName || !phone) {
            return renderCheckout(
                req, res,
                "Please enter your name and phone number.",
                400
            );
        }

        if (!orderType) {
            return renderCheckout(
                req, res,
                "Please select a valid order type.",
                400
            );
        }

        if (orderType === "Room" && !roomNumber) {
            return renderCheckout(
                req, res,
                "Please enter your room number for room delivery.",
                400
            );
        }

        // Recheck food item availability and prices from the database.
        const orderItems = [];
        let totalAmount = 0;

        for (const cartItem of cart) {
            if (!mongoose.isValidObjectId(cartItem.foodItemId)) {
                return renderCheckout(
                    req, res,
                    "A food item in your cart is invalid. Please update your cart.",
                    400
                );
            }

            const food = await FoodItem.findById(cartItem.foodItemId);

            if (!food || (food.status && food.status !== "Available")) {
                return renderCheckout(
                    req, res,
                    `${cartItem.itemName} is currently unavailable. Please remove it from your cart.`,
                    400
                );
            }

            const quantity = Number(cartItem.quantity);
            const price = Number(food.price);

            if (!Number.isInteger(quantity) || quantity < 1 ||
                !Number.isFinite(price) || price < 0) {
                return renderCheckout(
                    req, res,
                    "An item in your cart has invalid quantity or price.",
                    400
                );
            }

            const subtotal = price * quantity;
            totalAmount += subtotal;

            orderItems.push({
                foodItem: food._id,
                itemName: food.itemName,
                price,
                quantity,
                subtotal
            });
        }

        const newOrder = await FoodOrder.create({
            customerName,
            phone,
            orderType, // Only Room, Takeaway, or Restaurant is saved.
            roomNumber: orderType === "Room" ? roomNumber : "",
            items: orderItems,
            totalAmount,
            notes,
            status: "Pending",
            orderedAt: new Date()
        });

        req.session[CART_KEY] = [];
        req.session.foodCustomerPhone = phone;
        req.session.lastFoodOrderId = String(newOrder._id);

        await new Promise((resolve, reject) => {
            req.session.save(err => err ? reject(err) : resolve());
        });

        return res.redirect(
            `/user/food-orders/confirmation/${newOrder._id}`
        );

    } catch (error) {
        console.error("Place Food Order Error:", error);

        if (error.name === "ValidationError") {
            return renderCheckout(
                req, res,
                Object.values(error.errors).map(item => item.message).join(" "),
                400
            );
        }

        return renderCheckout(
            req, res,
            "Your order could not be placed. Please try again.",
            500
        );
    }
};

// ==========================================
// ORDER CONFIRMATION
// GET /user/food-orders/confirmation/:id
// ==========================================
export const getFoodOrderConfirmation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect("/user/food-orders");
        }

        const order = await FoodOrder.findById(id)
            .populate("items.foodItem");

        if (!order) {
            return res.redirect("/user/food-orders");
        }

        if (String(req.session.lastFoodOrderId || "") !== String(order._id)) {
            return res.status(403).send("This order confirmation is not available in this session.");
        }

        return res.render("user/foodOrders/confirmation", {
            title: "Order Confirmation | Royal Hotel",
            order
        });

    } catch (error) {
        console.error("Food Order Confirmation Error:", error);
        return res.status(500).send("Unable to load order confirmation.");
    }
};

// ==========================================
// MY ORDERS PAGE
// GET /user/food-orders/my-order
// ==========================================
export const getMyFoodOrders = async (req, res) => {
    try {
        const phone = req.session.foodCustomerPhone || "";

        let orders = [];

        if (phone) {
            orders = await FoodOrder.find({ phone })
                .sort({ orderedAt: -1 });
        }

        return res.render("user/foodOrders/my-order", {
            title: "My Food Orders | Royal Hotel",
            orders,
            phone,
            error: null
        });

    } catch (error) {
        console.error("My Food Orders Error:", error);
        return res.status(500).send("Unable to load your food orders.");
    }
};

// ==========================================
// FIND MY ORDERS BY PHONE
// POST /user/food-orders/my-order
// ==========================================
export const findMyFoodOrdersByPhone = async (req, res) => {
    try {
        const phone = String(req.body.phone || "").trim();

        if (!phone) {
            return res.status(400).render("user/foodOrders/my-order", {
                title: "My Food Orders | Royal Hotel",
                orders: [],
                phone: "",
                error: "Please enter your phone number."
            });
        }

        req.session.foodCustomerPhone = phone;

        const orders = await FoodOrder.find({ phone })
            .sort({ orderedAt: -1 });

        await new Promise((resolve, reject) => {
            req.session.save(err => err ? reject(err) : resolve());
        });

        return res.render("user/foodOrders/my-order", {
            title: "My Food Orders | Royal Hotel",
            orders,
            phone,
            error: null
        });

    } catch (error) {
        console.error("Find My Food Orders Error:", error);
        return res.status(500).send("Unable to find your food orders.");
    }
};

// ==========================================
// FOOD ORDER DETAILS
// GET /user/food-orders/detail/:id
// ==========================================
export const getFoodOrderDetail = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect("/user/food-orders/my-order");
        }

        const order = await FoodOrder.findById(id)
            .populate("items.foodItem");

        if (!order) {
            return res.redirect("/user/food-orders/my-order");
        }

        const sessionPhone = String(req.session.foodCustomerPhone || "");

        if (!sessionPhone || sessionPhone !== String(order.phone)) {
            return res.status(403).send(
                "Please find your orders using the phone number associated with this order."
            );
        }

        return res.render("user/foodOrders/detail", {
            title: "Food Order Details | Royal Hotel",
            order
        });

    } catch (error) {
        console.error("Food Order Detail Error:", error);
        return res.status(500).send("Unable to load food order details.");
    }
};
