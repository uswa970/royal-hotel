
import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
    {
        customerId: {
            type: String,
            unique: true,
            trim: true
        },

        fullName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: ""
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        gender: {
            type: String,
            enum: ["Male", "Female", "Other"],
            default: "Other"
        },

        dateOfBirth: {
            type: Date,
            default: null
        },

        nationality: {
            type: String,
            trim: true,
            default: ""
        },

        idNumber: {
            type: String,
            trim: true,
            default: ""
        },

        address: {
            type: String,
            trim: true,
            default: ""
        },

        customerType: {
            type: String,
            enum: ["Regular", "VIP", "New"],
            default: "New"
        },

        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        },

        notes: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const Customer = mongoose.model("Customer", customerSchema);

export default Customer;
