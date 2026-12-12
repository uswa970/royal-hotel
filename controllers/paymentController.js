
import mongoose from "mongoose";
import Payment from "../models/Payment.js";

const ADMIN_URL = "/admin/payments";

const allowedMethods = [
    "Cash",
    "Card",
    "Bank Transfer",
    "JazzCash",
    "EasyPaisa"
];

// Admin: View All Repair Payments
export const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .sort({ createdAt: -1 });

        const totalRecords = payments.length;

        const totalRepairCost = payments.reduce(
            (sum, item) => sum + item.repairCost,
            0
        );

        const totalReceived = payments.reduce(
            (sum, item) => sum + item.paidAmount,
            0
        );

        const totalPending = totalRepairCost - totalReceived;

        const paidRecords = payments.filter(
            item => item.paymentStatus === "Paid"
        ).length;

        const pendingRecords = payments.filter(
            item => item.paymentStatus !== "Paid"
        ).length;

        res.render("admin/payments/index", {
            title: "Repair Payments | Royal Hotel",
            payments,
            totalRecords,
            totalRepairCost,
            totalReceived,
            totalPending,
            paidRecords,
            pendingRecords,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Payment List Error:", error);
        res.status(500).send("Unable to load repair payments.");
    }
};

// Admin: View Single Repair Payment
export const getPaymentDetail = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.redirect(
                `${ADMIN_URL}?error=Invalid%20payment%20ID`
            );
        }

        const payment = await Payment.findById(id);

        if (!payment) {
            return res.redirect(
                `${ADMIN_URL}?error=Payment%20record%20not%20found`
            );
        }

        res.render("admin/payments/detail", {
            title: "Repair Payment Details | Royal Hotel",
            payment
        });

    } catch (error) {
        console.error("Payment Detail Error:", error);
        res.status(500).send("Unable to load payment details.");
    }
};
