
import express from "express";

import {
    getCustomers,
    getCustomerDetails,
    deleteCustomer
} from "../controllers/customerController.js";

const router = express.Router();

// Show All Customers
router.get("/", getCustomers);

// Customer Details
router.get("/details/:id", getCustomerDetails);

// Delete Customer
router.post("/delete/:id", deleteCustomer);

export default router;
