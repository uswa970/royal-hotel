import express from "express";

import {
    getAllMaintenance,
    addMaintenance,
    updateMaintenance,
    deleteMaintenance
} from "../controllers/maintenanceController.js";

const router = express.Router();

// Maintenance list
router.get("/", getAllMaintenance);

// Add maintenance
router.post("/add", addMaintenance);

// Update maintenance
router.post("/edit/:id", updateMaintenance);

// Delete maintenance
router.post("/delete/:id", deleteMaintenance);

export default router;