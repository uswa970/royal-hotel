
import express from "express";

import {
    getAttendance,
    addAttendance,
    updateAttendance,
    deleteAttendance
} from "../controllers/attendanceController.js";

const router = express.Router();

// Display Attendance Page
router.get("/", getAttendance);

// Add Attendance
router.post("/add", addAttendance);

// Update Attendance
router.post("/update/:id", updateAttendance);

// Delete Attendance
router.post("/delete/:id", deleteAttendance);

export default router;
