
import express from "express";

import {
    getUserLaundry,
    getAddLaundry,
    createLaundry,
    getLaundryDetail,
    getEditLaundry,
    updateLaundry,
    deleteLaundry,
    getAdminLaundry,
    getAdminLaundryBill
} from "../controllers/laundryController.js";

const router = express.Router();

// ==========================================
// USER LAUNDRY ROUTES
// ==========================================

router.get("/user/laundry", getUserLaundry);

router.get("/user/laundry/add", getAddLaundry);

router.post("/user/laundry/add", createLaundry);

router.get("/user/laundry/detail/:id", getLaundryDetail);

router.get("/user/laundry/edit/:id", getEditLaundry);

router.post("/user/laundry/edit/:id", updateLaundry);

router.post("/user/laundry/delete/:id", deleteLaundry);


// ==========================================
// ADMIN LAUNDRY ROUTES
// ==========================================

router.get("/admin/laundry", getAdminLaundry);

router.get("/admin/laundry/:id/bill", getAdminLaundryBill);

// ADMIN DELETE ROUTE - NEW
router.post("/admin/laundry/:id/delete", deleteLaundry);


export default router;
