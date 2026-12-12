
import mongoose from "mongoose";
import Laundry from "../models/Laundry.js";

// ==========================================
// USER SIDE: SHOW ALL LAUNDRY RECORDS
// ==========================================

export const getUserLaundry = async (req, res) => {
    try {
        const laundryItems = await Laundry.find().sort({
            createdAt: -1
        });

        return res.render("user/laundry/index", {
            title: "Laundry | Royal Hotel",
            laundryItems,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get User Laundry Error:", error);
        return res.status(500).send("Unable to load laundry records.");
    }
};


// ==========================================
// USER SIDE: SHOW ADD LAUNDRY FORM
// ==========================================

export const getAddLaundry = (req, res) => {
    return res.render("user/laundry/add", {
        title: "Add Laundry | Royal Hotel",
        error: req.query.error || ""
    });
};


// ==========================================
// USER SIDE: CREATE LAUNDRY RECORD
// ==========================================

export const createLaundry = async (req, res) => {
    try {
        const {
            customerName,
            roomNumber,
            clothesDetails,
            quantity,
            totalBill,
            paidAmount
        } = req.body;

        if (
            !customerName?.trim() ||
            !roomNumber?.trim() ||
            !clothesDetails?.trim()
        ) {
            return res.redirect(
                "/user/laundry/add?error=" +
                encodeURIComponent("Please fill all required fields.")
            );
        }

        const parsedQuantity = Number(quantity);
        const parsedTotalBill = Number(totalBill);
        const parsedPaidAmount = Number(paidAmount);

        if (
            !Number.isFinite(parsedQuantity) ||
            parsedQuantity < 1 ||
            !Number.isFinite(parsedTotalBill) ||
            parsedTotalBill < 0 ||
            !Number.isFinite(parsedPaidAmount) ||
            parsedPaidAmount < 0
        ) {
            return res.redirect(
                "/user/laundry/add?error=" +
                encodeURIComponent("Please enter valid quantity and bill amounts.")
            );
        }

        if (parsedPaidAmount > parsedTotalBill) {
            return res.redirect(
                "/user/laundry/add?error=" +
                encodeURIComponent("Paid amount cannot exceed total bill.")
            );
        }

        await Laundry.create({
            customerName: customerName.trim(),
            roomNumber: roomNumber.trim(),
            clothesDetails: clothesDetails.trim(),
            quantity: parsedQuantity,
            totalBill: parsedTotalBill,
            paidAmount: parsedPaidAmount
        });

        return res.redirect(
            "/user/laundry?success=" +
            encodeURIComponent("Laundry record added successfully.")
        );

    } catch (error) {
        console.error("Create Laundry Error:", error);

        return res.redirect(
            "/user/laundry/add?error=" +
            encodeURIComponent("Unable to add laundry record.")
        );
    }
};


// ==========================================
// USER SIDE: LAUNDRY DETAILS
// ==========================================

export const getLaundryDetail = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).send("Invalid laundry record ID.");
        }

        const laundry = await Laundry.findById(id);

        if (!laundry) {
            return res.status(404).send("Laundry record not found.");
        }

        return res.render("user/laundry/detail", {
            title: "Laundry Details | Royal Hotel",
            laundry
        });

    } catch (error) {
        console.error("Laundry Detail Error:", error);
        return res.status(500).send("Unable to load laundry details.");
    }
};


// ==========================================
// USER SIDE: SHOW EDIT LAUNDRY FORM
// ==========================================

export const getEditLaundry = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).send("Invalid laundry record ID.");
        }

        const laundry = await Laundry.findById(id);

        if (!laundry) {
            return res.status(404).send("Laundry record not found.");
        }

        return res.render("user/laundry/edit", {
            title: "Edit Laundry | Royal Hotel",
            laundry,
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get Edit Laundry Error:", error);
        return res.status(500).send("Unable to open edit form.");
    }
};


// ==========================================
// USER SIDE: UPDATE LAUNDRY RECORD
// ==========================================

export const updateLaundry = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).send("Invalid laundry record ID.");
        }

        const {
            customerName,
            roomNumber,
            clothesDetails,
            quantity,
            totalBill,
            paidAmount
        } = req.body;

        if (
            !customerName?.trim() ||
            !roomNumber?.trim() ||
            !clothesDetails?.trim()
        ) {
            return res.redirect(
                `/user/laundry/edit/${id}?error=` +
                encodeURIComponent("Please fill all required fields.")
            );
        }

        const parsedQuantity = Number(quantity);
        const parsedTotalBill = Number(totalBill);
        const parsedPaidAmount = Number(paidAmount);

        if (
            !Number.isFinite(parsedQuantity) ||
            parsedQuantity < 1 ||
            !Number.isFinite(parsedTotalBill) ||
            parsedTotalBill < 0 ||
            !Number.isFinite(parsedPaidAmount) ||
            parsedPaidAmount < 0
        ) {
            return res.redirect(
                `/user/laundry/edit/${id}?error=` +
                encodeURIComponent("Please enter valid quantity and bill amounts.")
            );
        }

        if (parsedPaidAmount > parsedTotalBill) {
            return res.redirect(
                `/user/laundry/edit/${id}?error=` +
                encodeURIComponent("Paid amount cannot exceed total bill.")
            );
        }

        const updatedLaundry = await Laundry.findByIdAndUpdate(
            id,
            {
                customerName: customerName.trim(),
                roomNumber: roomNumber.trim(),
                clothesDetails: clothesDetails.trim(),
                quantity: parsedQuantity,
                totalBill: parsedTotalBill,
                paidAmount: parsedPaidAmount
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedLaundry) {
            return res.status(404).send("Laundry record not found.");
        }

        return res.redirect(
            "/user/laundry?success=" +
            encodeURIComponent("Laundry record updated successfully.")
        );

    } catch (error) {
        console.error("Update Laundry Error:", error);

        return res.redirect(
            `/user/laundry/edit/${req.params.id}?error=` +
            encodeURIComponent("Unable to update laundry record.")
        );
    }
};


// ==========================================
// USER + ADMIN: DELETE LAUNDRY RECORD
// ==========================================

export const deleteLaundry = async (req, res) => {

    const isAdmin = req.originalUrl.startsWith("/admin/");

    const redirectPath = isAdmin
        ? "/admin/laundry"
        : "/user/laundry";

    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(
                redirectPath + "?error=" +
                encodeURIComponent("Invalid laundry record ID.")
            );
        }

        const deletedLaundry = await Laundry.findByIdAndDelete(id);

        if (!deletedLaundry) {
            return res.redirect(
                redirectPath + "?error=" +
                encodeURIComponent("Laundry record not found.")
            );
        }

        return res.redirect(
            redirectPath + "?success=" +
            encodeURIComponent("Laundry record deleted successfully.")
        );

    } catch (error) {
        console.error("Delete Laundry Error:", error);

        return res.redirect(
            redirectPath + "?error=" +
            encodeURIComponent("Unable to delete laundry record.")
        );
    }
};


// ==========================================
// ADMIN SIDE: SHOW ALL LAUNDRY RECORDS
// ==========================================

export const getAdminLaundry = async (req, res) => {
    try {
        const laundryRecords = await Laundry.find().sort({
            createdAt: -1
        });

        const totalOrders = laundryRecords.length;

        const totalBills = laundryRecords.reduce(
            (sum, item) => sum + Number(item.totalBill || 0),
            0
        );

        const totalPayments = laundryRecords.reduce(
            (sum, item) => sum + Number(item.paidAmount || 0),
            0
        );

        const totalBalance = totalBills - totalPayments;

        return res.render("admin/laundry/index", {
            title: "Laundry Management | Royal Hotel",
            laundryRecords,
            totalOrders,
            totalBills,
            totalPayments,
            totalBalance,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Admin Laundry Error:", error);
        return res.status(500).send("Unable to load admin laundry records.");
    }
};


// ==========================================
// ADMIN SIDE: SHOW LAUNDRY BILL
// ==========================================

export const getAdminLaundryBill = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).send("Invalid laundry bill ID.");
        }

        const laundry = await Laundry.findById(id);

        if (!laundry) {
            return res.status(404).send("Laundry bill not found.");
        }

        return res.render("admin/laundry/bill", {
            title: "Laundry Bill | Royal Hotel",
            laundry
        });

    } catch (error) {
        console.error("Admin Laundry Bill Error:", error);
        return res.status(500).send("Unable to load laundry bill.");
    }
};
