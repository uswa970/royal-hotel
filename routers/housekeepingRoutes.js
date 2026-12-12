
import express from "express";

import {
    getAllHousekeeping,
    showAddHousekeeping,
    createHousekeeping,
    getHousekeepingDetails,
    showEditHousekeeping,
    updateHousekeeping,
    updateHousekeepingStatus,
    deleteHousekeeping
} from "../controllers/housekeepingController.js";

const router = express.Router();

// Housekeeping Index
router.get("/admin/housekeeping", getAllHousekeeping);

// Add Housekeeping
router.get("/admin/housekeeping/add", showAddHousekeeping);
router.post("/admin/housekeeping/add", createHousekeeping);

// Edit Housekeeping
router.get("/admin/housekeeping/:id/edit", showEditHousekeeping);
router.post("/admin/housekeeping/:id/edit", updateHousekeeping);

// Update Status
router.post(
    "/admin/housekeeping/:id/status",
    updateHousekeepingStatus
);

// Delete Housekeeping
router.post(
    "/admin/housekeeping/:id/delete",
    deleteHousekeeping
);

// Details (keep last)
router.get("/admin/housekeeping/:id", getHousekeepingDetails);

// IMPORTANT: Default export
export default router;
