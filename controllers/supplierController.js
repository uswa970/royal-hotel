
import mongoose from "mongoose";
import Supplier from "../models/Supplier.js";

const redirectError = (res, message) => {
    return res.redirect(
        "/admin/suppliers?error=" + encodeURIComponent(message)
    );
};

const redirectSuccess = (res, message) => {
    return res.redirect(
        "/admin/suppliers?success=" + encodeURIComponent(message)
    );
};

// Read multiple item fields from the submitted form
const makeItems = (body) => {
    const names = Array.isArray(body.itemName)
        ? body.itemName
        : [body.itemName].filter(Boolean);

    const categories = Array.isArray(body.category)
        ? body.category
        : [body.category].filter(Boolean);

    const quantities = Array.isArray(body.quantity)
        ? body.quantity
        : [body.quantity].filter(value => value !== undefined);

    const units = Array.isArray(body.unit)
        ? body.unit
        : [body.unit].filter(Boolean);

    const prices = Array.isArray(body.unitPrice)
        ? body.unitPrice
        : [body.unitPrice].filter(value => value !== undefined);

    return names.map((name, index) => {
        const quantity = Number(quantities[index]);
        const unitPrice = Number(prices[index]);

        return {
            itemName: String(name || "").trim(),
            category: categories[index] || "Other",
            quantity,
            unit: units[index] || "Kg",
            unitPrice,
            totalPrice: quantity * unitPrice
        };
    }).filter(item => item.itemName);
};

const calculatePaymentStatus = (grandTotal, paidAmount) => {
    if (paidAmount === 0) return "Unpaid";
    if (paidAmount < grandTotal) return "Partial";
    return "Paid";
};

const validateSupplierData = (body, items) => {
    if (!body.supplierName?.trim()) {
        return "Supplier name is required.";
    }

    if (!body.phone?.trim()) {
        return "Supplier phone number is required.";
    }

    if (!body.deliveryDate || Number.isNaN(new Date(body.deliveryDate).getTime())) {
        return "Please enter a valid delivery date.";
    }

    if (!items.length) {
        return "Please add at least one supplied item.";
    }

    for (const item of items) {
        if (
            !item.itemName ||
            !Number.isFinite(item.quantity) ||
            item.quantity <= 0 ||
            !Number.isFinite(item.unitPrice) ||
            item.unitPrice < 0
        ) {
            return "Please check item names, quantities and prices.";
        }
    }

    return null;
};


// GET ALL SUPPLIER DELIVERY RECORDS
export const getAllSuppliers = async (req, res) => {
    try {
        const suppliers = await Supplier.find()
            .sort({ deliveryDate: -1, createdAt: -1 })
            .lean();

        const totalDeliveries = suppliers.length;

        const totalPurchases = suppliers.reduce(
            (sum, supplier) => sum + Number(supplier.grandTotal || 0), 0
        );

        const totalPaid = suppliers.reduce(
            (sum, supplier) => sum + Number(supplier.paidAmount || 0), 0
        );

        const totalPending = Math.max(0, totalPurchases - totalPaid);

        res.render("admin/suppliers/index", {
            title: "Suppliers | Royal Hotel",
            suppliers,
            totalDeliveries,
            totalPurchases,
            totalPaid,
            totalPending,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get Suppliers Error:", error);
        res.status(500).send("Unable to load suppliers: " + error.message);
    }
};


// SHOW ADD SUPPLIER FORM
export const showAddSupplier = (req, res) => {
    res.render("admin/suppliers/add", {
        title: "Add Supplier Delivery | Royal Hotel",
        error: req.query.error || ""
    });
};


// ADD SUPPLIER DELIVERY
export const addSupplier = async (req, res) => {
    try {
        const items = makeItems(req.body);
        const validationError = validateSupplierData(req.body, items);

        if (validationError) {
            return redirectError(res, validationError);
        }

        const grandTotal = items.reduce(
            (sum, item) => sum + item.totalPrice, 0
        );

        const paidAmount = Number(req.body.paidAmount || 0);

        if (
            !Number.isFinite(paidAmount) ||
            paidAmount < 0 ||
            paidAmount > grandTotal
        ) {
            return redirectError(res, "Paid amount cannot exceed the total bill.");
        }

        const supplier = new Supplier({
            supplierName: req.body.supplierName.trim(),
            companyName: req.body.companyName || "",
            phone: req.body.phone.trim(),
            address: req.body.address || "",
            deliveryDate: new Date(req.body.deliveryDate),
            items,
            grandTotal,
            paidAmount,
            paymentStatus: calculatePaymentStatus(grandTotal, paidAmount),
            paymentMethod: req.body.paymentMethod || "Cash",
            notes: req.body.notes || ""
        });

        await supplier.save();

        return redirectSuccess(res, "Supplier delivery added successfully.");

    } catch (error) {
        console.error("Add Supplier Error:", error);
        return redirectError(res, error.message);
    }
};


// SHOW SUPPLIER DELIVERY DETAILS
export const getSupplierDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send("Invalid supplier record ID.");
        }

        const supplier = await Supplier.findById(id).lean();

        if (!supplier) {
            return res.status(404).send("Supplier delivery record not found.");
        }

        res.render("admin/suppliers/detail", {
            title: "Supplier Delivery Details | Royal Hotel",
            supplier
        });

    } catch (error) {
        console.error("Supplier Details Error:", error);
        res.status(500).send("Unable to load details: " + error.message);
    }
};


// SHOW EDIT FORM
export const showEditSupplier = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send("Invalid supplier record ID.");
        }

        const supplier = await Supplier.findById(id).lean();

        if (!supplier) {
            return res.status(404).send("Supplier delivery record not found.");
        }

        res.render("admin/suppliers/edit", {
            title: "Edit Supplier Delivery | Royal Hotel",
            supplier,
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Edit Supplier Page Error:", error);
        res.status(500).send("Unable to open edit page: " + error.message);
    }
};


// UPDATE SUPPLIER DELIVERY
export const updateSupplier = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return redirectError(res, "Invalid supplier record ID.");
        }

        const supplier = await Supplier.findById(id);

        if (!supplier) {
            return redirectError(res, "Supplier delivery record not found.");
        }

        const items = makeItems(req.body);
        const validationError = validateSupplierData(req.body, items);

        if (validationError) {
            return redirectError(res, validationError);
        }

        const grandTotal = items.reduce(
            (sum, item) => sum + item.totalPrice, 0
        );

        const paidAmount = Number(req.body.paidAmount || 0);

        if (
            !Number.isFinite(paidAmount) ||
            paidAmount < 0 ||
            paidAmount > grandTotal
        ) {
            return redirectError(res, "Paid amount cannot exceed the total bill.");
        }

        supplier.supplierName = req.body.supplierName.trim();
        supplier.companyName = req.body.companyName || "";
        supplier.phone = req.body.phone.trim();
        supplier.address = req.body.address || "";
        supplier.deliveryDate = new Date(req.body.deliveryDate);
        supplier.items = items;
        supplier.grandTotal = grandTotal;
        supplier.paidAmount = paidAmount;
        supplier.paymentStatus = calculatePaymentStatus(grandTotal, paidAmount);
        supplier.paymentMethod = req.body.paymentMethod || "Cash";
        supplier.notes = req.body.notes || "";

        await supplier.save();

        return res.redirect(
            "/admin/suppliers?success=" +
            encodeURIComponent("Supplier delivery updated successfully.")
        );

    } catch (error) {
        console.error("Update Supplier Error:", error);
        return redirectError(res, error.message);
    }
};


// DELETE SUPPLIER DELIVERY
export const deleteSupplier = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return redirectError(res, "Invalid supplier record ID.");
        }

        const supplier = await Supplier.findByIdAndDelete(id);

        if (!supplier) {
            return redirectError(res, "Supplier record not found.");
        }

        return redirectSuccess(res, "Supplier delivery record deleted successfully.");

    } catch (error) {
        console.error("Delete Supplier Error:", error);
        return redirectError(res, error.message);
    }
};
