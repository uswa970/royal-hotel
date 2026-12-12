
import express from "express";

import {
    getAllPayments,
    getPaymentDetail
} from "../controllers/paymentController.js";

const router = express.Router();

// Admin View Only Routes
router.get("/admin/payments", getAllPayments);
router.get("/admin/payments/:id", getPaymentDetail);

export default router;
