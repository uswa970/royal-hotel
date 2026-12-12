
import express from "express";

import {
    getAllSuppliers,
    showAddSupplier,
    addSupplier,
    getSupplierDetails,
    showEditSupplier,
    updateSupplier,
    deleteSupplier
} from "../controllers/supplierController.js";

const router = express.Router();

// Supplier delivery list
router.get("/admin/suppliers", getAllSuppliers);

// Add supplier delivery form
router.get("/admin/suppliers/add", showAddSupplier);

// Save supplier delivery
router.post("/admin/suppliers/add", addSupplier);

// Supplier delivery details
router.get("/admin/suppliers/detail/:id", getSupplierDetails);

// Edit supplier delivery form
router.get("/admin/suppliers/edit/:id", showEditSupplier);

// Update supplier delivery
router.post("/admin/suppliers/update/:id", updateSupplier);

// Delete supplier delivery
router.post("/admin/suppliers/delete/:id", deleteSupplier);

export default router;
