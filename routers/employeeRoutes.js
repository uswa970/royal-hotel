
import express from "express";

import {
    getEmployees,
    showAddEmployee,
    addEmployee,
    getEmployeeDetails,
    showEditEmployee,
    updateEmployee,
    deleteEmployee
} from "../controllers/employeeController.js";

const router = express.Router();

router.get("/", getEmployees);

router.get("/add", showAddEmployee);
router.post("/add", addEmployee);

router.get("/detail/:id", getEmployeeDetails);

router.get("/edit/:id", showEditEmployee);
router.post("/edit/:id", updateEmployee);

router.post("/delete/:id", deleteEmployee);

export default router;
