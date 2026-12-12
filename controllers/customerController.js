
import Customer from "../models/Customer.js";
import mongoose from "mongoose";

// ========================================
// HELPER: ESCAPE SEARCH TEXT
// ========================================

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// ========================================
// 1. SHOW ALL CUSTOMERS + SEARCH
// ========================================

export const getCustomers = async (req, res) => {
    try {
        const search = String(req.query.search || "").trim();

        let filter = {};

        if (search) {
            const regex = new RegExp(escapeRegex(search), "i");

            filter = {
                $or: [
                    { customerId: regex },
                    { fullName: regex },
                    { email: regex },
                    { phone: regex },
                    { idNumber: regex },
                    { nationality: regex },
                    { customerType: regex },
                    { status: regex }
                ]
            };
        }

        const customers = await Customer.find(filter)
            .sort({ createdAt: -1 });

        const [
            totalCustomers,
            activeCustomers,
            inactiveCustomers,
            vipCustomers
        ] = await Promise.all([
            Customer.countDocuments(),
            Customer.countDocuments({ status: "Active" }),
            Customer.countDocuments({ status: "Inactive" }),
            Customer.countDocuments({ customerType: "VIP" })
        ]);

        res.render("admin/customers/index", {
            title: "Customers | Royal Hotel",
            customers,
            search,
            totalCustomers,
            activeCustomers,
            inactiveCustomers,
            vipCustomers
        });

    } catch (error) {
        console.error("Get Customers Error:", error);
        res.status(500).send("Unable to load customers.");
    }
};


// ========================================
// 2. SHOW CUSTOMER DETAILS
// ========================================

export const getCustomerDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send("Invalid customer ID.");
        }

        const customer = await Customer.findById(id);

        if (!customer) {
            return res.status(404).send("Customer not found.");
        }

        res.render("admin/customers/details", {
            title: "Customer Details | Royal Hotel",
            customer
        });

    } catch (error) {
        console.error("Customer Details Error:", error);
        res.status(500).send("Unable to load customer details.");
    }
};


// ========================================
// 3. DELETE CUSTOMER
// ========================================

export const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send("Invalid customer ID.");
        }

        const customer = await Customer.findByIdAndDelete(id);

        if (!customer) {
            return res.status(404).send("Customer not found.");
        }

        res.redirect("/admin/customers");

    } catch (error) {
        console.error("Delete Customer Error:", error);
        res.status(500).send("Unable to delete customer.");
    }
};
