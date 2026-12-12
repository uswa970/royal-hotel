import express from "express";

import {
    getDepartments,
    showAddDepartment,
    addDepartment,
    getDepartmentDetails,
    showEditDepartment,
    updateDepartment,
    deleteDepartment
} from "../controllers/departmentController.js";

const router = express.Router();

// All Departments
router.get("/", getDepartments);

// Add Department
router.get("/add", showAddDepartment);
router.post("/add", addDepartment);

// Department Details
router.get("/details/:id", getDepartmentDetails);

// Edit Department
router.get("/edit/:id", showEditDepartment);
router.post("/edit/:id", updateDepartment);

// Delete Department
router.post("/delete/:id", deleteDepartment);

export default router;