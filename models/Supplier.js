
import mongoose from "mongoose";

const supplierItemSchema = new mongoose.Schema({
    itemName: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        enum: ["Vegetables", "Fruits", "Meat", "Dairy", "Grocery", "Beverages", "Other"],
        default: "Other"
    },
    quantity: {
        type: Number,
        required: true,
        min: 0.01
    },
    unit: {
        type: String,
        enum: ["Kg", "Gram", "Litre", "ML", "Piece", "Dozen", "Packet", "Bag", "Carton"],
        default: "Kg"
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },
    totalPrice: {
        type: Number,
        required: true,
        min: 0
    }
});

const supplierSchema = new mongoose.Schema({
    supplierName: {
        type: String,
        required: true,
        trim: true
    },
    companyName: {
        type: String,
        trim: true,
        default: ""
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        trim: true,
        default: ""
    },
    deliveryDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    items: {
        type: [supplierItemSchema],
        validate: {
            validator: items => items.length > 0,
            message: "At least one supplied item is required."
        }
    },
    grandTotal: {
        type: Number,
        required: true,
        min: 0
    },
    paidAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    paymentStatus: {
        type: String,
        enum: ["Unpaid", "Partial", "Paid"],
        default: "Unpaid"
    },
    paymentMethod: {
        type: String,
        enum: ["Cash", "Bank", "JazzCash", "EasyPaisa", "Credit"],
        default: "Cash"
    },
    notes: {
        type: String,
        trim: true,
        default: ""
    }
}, { timestamps: true });

const Supplier =
    mongoose.models.Supplier ||
    mongoose.model("Supplier", supplierSchema);

export default Supplier;
