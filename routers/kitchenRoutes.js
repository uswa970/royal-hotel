
import express from "express";

import {
    getKitchenDashboard,
    getKitchenOrders,
    updateKitchenOrderStatus
} from "../controllers/kitchenController.js";

const router = express.Router();

router.get("/admin/kitchen", getKitchenDashboard);

router.get("/admin/kitchen/orders", getKitchenOrders);

router.post(
    "/admin/kitchen/orders/:id/status",
    updateKitchenOrderStatus
);

export default router;
