import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
    {
        departmentName: {
            type: String,
            required: true,
            trim: true
        },

        departmentCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        managerName: {
            type: String,
            trim: true,
            default: ""
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

const Department = mongoose.model("Department", departmentSchema);

export default Department;