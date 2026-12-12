
import FoodOrder from "../models/FoodOrder.js";

export const getKitchenDashboard = async (req, res) => {
    try {
        const orders = await FoodOrder.find()
            .sort({ orderedAt: -1 });

        const totalOrders = orders.length;

        const pendingOrders = orders.filter(
            order => order.status === "Pending"
        ).length;

        const preparingOrders = orders.filter(
            order => order.status === "Preparing"
        ).length;

        const readyOrders = orders.filter(
            order => order.status === "Ready"
        ).length;

        res.render("admin/kitchen/dashboard", {
            orders,
            totalOrders,
            pendingOrders,
            preparingOrders,
            readyOrders
        });

    } catch (error) {
        console.error("Kitchen Dashboard Error:", error);
        res.status(500).send("Kitchen Dashboard Error");
    }
};

export const getKitchenOrders = async (req, res) => {
    try {
        const orders = await FoodOrder.find()
            .sort({ orderedAt: -1 });

        res.render("admin/kitchen/orders", {
            orders,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Kitchen Orders Error:", error);
        res.status(500).send("Kitchen Orders Error");
    }
};

export const updateKitchenOrderStatus = async (req, res) => {
    try {
        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Preparing",
            "Ready",
            "Delivered",
            "Cancelled"
        ];

        const { status } = req.body;

        if (!allowedStatuses.includes(status)) {
            return res.redirect(
                "/admin/kitchen/orders?error=Invalid+order+status"
            );
        }

        const order = await FoodOrder.findById(req.params.id);

        if (!order) {
            return res.redirect(
                "/admin/kitchen/orders?error=Order+not+found"
            );
        }

        order.status = status;
        await order.save();

        res.redirect(
            "/admin/kitchen/orders?success=Order+status+updated"
        );

    } catch (error) {
        console.error("Kitchen Status Error:", error);
        res.redirect(
            "/admin/kitchen/orders?error=Unable+to+update+order"
        );
    }
};
