
import mongoose from "mongoose";

const salarySchema = new mongoose.Schema(
    {
        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            required: true
        },

        employeeName: {
            type: String,
            required: true,
            trim: true
        },

        salaryMonth: {
            type: String,
            required: true,
            trim: true
        },

        salaryAmount: {
            type: Number,
            required: true,
            min: 0
        },

        paidAmount: {
            type: Number,
            default: 0,
            min: 0
        },

        paymentDate: {
            type: Date,
            default: null
        },

        paymentMethod: {
            type: String,
            enum: ["Cash", "Bank", "JazzCash", "EasyPaisa"],
            default: "Cash"
        },

        notes: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["Pending", "Partial", "Paid"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

salarySchema.index(
    { employeeId: 1, salaryMonth: 1 },
    { unique: true }
);

const Salary =
    mongoose.models.Salary || mongoose.model("Salary", salarySchema);

export default Salary;
