import mongoose from "mongoose";

const maintenanceSchema = new mongoose.Schema(
    {
        roomNumber: {
            type: String,
            required: [true, "Room number is required"],
            trim: true
        },

        issueTitle: {
            type: String,
            required: [true, "Issue title is required"],
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        priority: {
            type: String,
            enum: ["Low", "Medium", "High", "Urgent"],
            default: "Medium"
        },

        assignedTo: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed"],
            default: "Pending"
        },

        reportedDate: {
            type: Date,
            default: Date.now
        },

        scheduledDate: {
            type: Date,
            default: null
        },

        cost: {
            type: Number,
            min: 0,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const Maintenance = mongoose.model("Maintenance", maintenanceSchema);

export default Maintenance;