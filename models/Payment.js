
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
    {
        guestName: {
            type: String,
            required: true,
            trim: true
        },

        roomNumber: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            trim: true,
            default: ""
        },

        repairItem: {
            type: String,
            required: true,
            trim: true
        },

        repairDescription: {
            type: String,
            trim: true,
            default: ""
        },

        repairCost: {
            type: Number,
            required: true,
            min: 0
        },

        paidAmount: {
            type: Number,
            required: true,
            min: 0
        },

        paymentMethod: {
            type: String,
            enum: [
                "Cash",
                "Card",
                "Bank Transfer",
                "JazzCash",
                "EasyPaisa"
            ],
            required: true
        },

        paymentStatus: {
            type: String,
            enum: ["Paid", "Partial", "Pending"],
            default: "Pending"
        },

        repairDate: {
            type: Date,
            default: Date.now
        },

        addedBy: {
            type: String,
            trim: true,
            default: "Receptionist"
        }
    },
    {
        timestamps: true
    }
);

paymentSchema.pre("validate", function () {
    if (this.paidAmount >= this.repairCost) {
        this.paymentStatus = "Paid";
    } else if (this.paidAmount > 0) {
        this.paymentStatus = "Partial";
    } else {
        this.paymentStatus = "Pending";
    }
});

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
