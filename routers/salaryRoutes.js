
import express from "express";

import {
    getAllSalaries,
    addSalary,
    updateSalary,
    deleteSalary,
    getEmployeeSalaries
} from "../controllers/salaryController.js";

const router = express.Router();


// ===================================
// ADMIN SALARY MANAGEMENT
// ===================================

// Salary list
router.get("/admin/salaries", getAllSalaries);

// Add salary
router.post("/admin/salaries/add", addSalary);

// Update salary
router.post("/admin/salaries/update/:id", updateSalary);

// Delete salary
router.post("/admin/salaries/delete/:id", deleteSalary);


// ===================================
// EMPLOYEE SALARY
// ===================================

// Employee salary history
router.get("/user/salary/:employeeId", getEmployeeSalaries);


export default router;
