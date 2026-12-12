
import express from "express";

import {
    getReportsIndex,
    getBookingReport,
    getEmployeeReport,
    getFoodOrderReport,
    getRevenueReport
} from "../controllers/reportController.js";

const router = express.Router();

router.get("/admin/reports", getReportsIndex);
router.get("/admin/reports/booking", getBookingReport);
router.get("/admin/reports/employee", getEmployeeReport);
router.get("/admin/reports/food-order", getFoodOrderReport);
router.get("/admin/reports/revenue", getRevenueReport);

export default router;
