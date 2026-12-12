
import mongoose from "mongoose";

const housekeepingSchema = new mongoose.Schema(
    {
        roomId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            required: true
        },

        taskType: {
            type: String,
            enum: [
                "Cleaning",
                "Laundry",
                "Maintenance",
                "Inspection",
                "Other"
            ],
            required: true
        },

        task: {
            type: String,
            required: true,
            trim: true
        },

        priority: {
            type: String,
            enum: ["Low", "Medium", "High", "Urgent"],
            default: "Medium"
        },

        status: {
            type: String,
            enum: [
                "Pending",
                "In Progress",
                "Completed",
                "On Hold"
            ],
            default: "Pending"
        },

        scheduledDate: {
            type: Date,
            required: true
        },

        completedAt: {
            type: Date,
            default: null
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

const Housekeeping =
    mongoose.models.Housekeeping ||
    mongoose.model("Housekeeping", housekeepingSchema);

export default Housekeeping;
