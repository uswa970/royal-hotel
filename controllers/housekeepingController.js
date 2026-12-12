
import mongoose from "mongoose";

import Housekeeping from "../models/Housekeeping.js";
import Room from "../models/Room.js";
import Employee from "../models/Employee.js";

const BASE_URL = "/admin/housekeeping";

// Get all housekeeping tasks
export const getAllHousekeeping = async (req, res) => {
    try {
        const tasks = await Housekeeping.find()
            .populate("roomId", "roomNumber floor")
            .populate("employeeId", "employeeId designation")
            .sort({ createdAt: -1 })
            .lean();

        const totalTasks = await Housekeeping.countDocuments();

        const pendingTasks = await Housekeeping.countDocuments({
            status: "Pending"
        });

        const inProgressTasks = await Housekeeping.countDocuments({
            status: "In Progress"
        });

        const completedTasks = await Housekeeping.countDocuments({
            status: "Completed"
        });

        res.render("admin/housekeeping/index", {
            tasks,
            totalTasks,
            pendingTasks,
            inProgressTasks,
            completedTasks,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get Housekeeping Error:", error);
        res.status(500).send("Unable to load housekeeping tasks.");
    }
};


// Show Add Housekeeping Form
export const showAddHousekeeping = async (req, res) => {
    try {
        const rooms = await Room.find().sort({ roomNumber: 1 });
        const employees = await Employee.find().sort({ createdAt: -1 });

        res.render("admin/housekeeping/add", {
            rooms,
            employees,
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Show Add Housekeeping Error:", error);
        res.status(500).send("Unable to open add housekeeping page.");
    }
};


// Create Housekeeping Task
export const createHousekeeping = async (req, res) => {
    try {
        const {
            roomId,
            employeeId,
            taskType,
            task,
            priority,
            scheduledDate,
            notes
        } = req.body;

        if (
            !roomId ||
            !employeeId ||
            !taskType ||
            !task ||
            !scheduledDate
        ) {
            return res.redirect(
                `${BASE_URL}/add?error=${encodeURIComponent("Please fill all required fields.")}`
            );
        }

        if (
            !mongoose.isValidObjectId(roomId) ||
            !mongoose.isValidObjectId(employeeId)
        ) {
            return res.redirect(
                `${BASE_URL}/add?error=${encodeURIComponent("Invalid room or employee.")}`
            );
        }

        const room = await Room.findById(roomId);
        const employee = await Employee.findById(employeeId);

        if (!room || !employee) {
            return res.redirect(
                `${BASE_URL}/add?error=${encodeURIComponent("Selected room or employee was not found.")}`
            );
        }

        const taskDate = new Date(scheduledDate);

        if (Number.isNaN(taskDate.getTime())) {
            return res.redirect(
                `${BASE_URL}/add?error=${encodeURIComponent("Invalid scheduled date.")}`
            );
        }

        await Housekeeping.create({
            roomId,
            employeeId,
            taskType,
            task: task.trim(),
            priority: priority || "Medium",
            scheduledDate: taskDate,
            notes: notes || ""
        });

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent("Housekeeping task created successfully.")}`
        );

    } catch (error) {
        console.error("Create Housekeeping Error:", error);

        res.redirect(
            `${BASE_URL}/add?error=${encodeURIComponent(error.message)}`
        );
    }
};


// Show Housekeeping Details
export const getHousekeepingDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent("Invalid task ID.")}`
            );
        }

        const task = await Housekeeping.findById(id)
            .populate("roomId", "roomNumber floor")
            .populate("employeeId", "employeeId designation");

        if (!task) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent("Housekeeping task not found.")}`
            );
        }

        res.render("admin/housekeeping/details", {
            task
        });

    } catch (error) {
        console.error("Housekeeping Details Error:", error);
        res.status(500).send("Unable to load task details.");
    }
};


// Show Edit Housekeeping Form
export const showEditHousekeeping = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid task ID`);
        }

        const task = await Housekeeping.findById(id);
        const rooms = await Room.find().sort({ roomNumber: 1 });
        const employees = await Employee.find().sort({ createdAt: -1 });

        if (!task) {
            return res.redirect(`${BASE_URL}?error=Task not found`);
        }

        res.render("admin/housekeeping/edit", {
            task,
            rooms,
            employees,
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Show Edit Housekeeping Error:", error);
        res.status(500).send("Unable to open edit housekeeping page.");
    }
};


// Update Housekeeping Task
export const updateHousekeeping = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid task ID`);
        }

        const {
            roomId,
            employeeId,
            taskType,
            task,
            priority,
            status,
            scheduledDate,
            notes
        } = req.body;

        if (
            !roomId ||
            !employeeId ||
            !taskType ||
            !task ||
            !scheduledDate
        ) {
            return res.redirect(
                `${BASE_URL}/${id}/edit?error=${encodeURIComponent("Please fill all required fields.")}`
            );
        }

        if (
            !mongoose.isValidObjectId(roomId) ||
            !mongoose.isValidObjectId(employeeId)
        ) {
            return res.redirect(
                `${BASE_URL}/${id}/edit?error=${encodeURIComponent("Invalid room or employee.")}`
            );
        }

        const room = await Room.findById(roomId);
        const employee = await Employee.findById(employeeId);

        if (!room || !employee) {
            return res.redirect(
                `${BASE_URL}/${id}/edit?error=${encodeURIComponent("Selected room or employee was not found.")}`
            );
        }

        const taskDate = new Date(scheduledDate);

        if (Number.isNaN(taskDate.getTime())) {
            return res.redirect(
                `${BASE_URL}/${id}/edit?error=${encodeURIComponent("Invalid scheduled date.")}`
            );
        }

        const updateData = {
            roomId,
            employeeId,
            taskType,
            task: task.trim(),
            priority: priority || "Medium",
            status: status || "Pending",
            scheduledDate: taskDate,
            notes: notes || ""
        };

        if (updateData.status === "Completed") {
            const existingTask = await Housekeeping.findById(id);

            if (!existingTask) {
                return res.redirect(`${BASE_URL}?error=Task not found`);
            }

            updateData.completedAt =
                existingTask.completedAt || new Date();
        } else {
            updateData.completedAt = null;
        }

        const updatedTask = await Housekeeping.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.redirect(`${BASE_URL}?error=Task not found`);
        }

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent("Housekeeping task updated successfully.")}`
        );

    } catch (error) {
        console.error("Update Housekeeping Error:", error);

        res.redirect(
            `${BASE_URL}?error=${encodeURIComponent(error.message)}`
        );
    }
};


// Update Only Task Status
export const updateHousekeepingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Completed",
            "On Hold"
        ];

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid task ID`);
        }

        if (!allowedStatuses.includes(status)) {
            return res.redirect(`${BASE_URL}?error=Invalid task status`);
        }

        const updateData = {
            status,
            completedAt: status === "Completed" ? new Date() : null
        };

        const updatedTask = await Housekeeping.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.redirect(`${BASE_URL}?error=Task not found`);
        }

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent("Task status updated successfully.")}`
        );

    } catch (error) {
        console.error("Update Housekeeping Status Error:", error);
        res.redirect(
            `${BASE_URL}?error=${encodeURIComponent("Unable to update task status.")}`
        );
    }
};


// Delete Housekeeping Task
export const deleteHousekeeping = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid task ID`);
        }

        const deletedTask = await Housekeeping.findByIdAndDelete(id);

        if (!deletedTask) {
            return res.redirect(`${BASE_URL}?error=Task not found`);
        }

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent("Housekeeping task deleted successfully.")}`
        );

    } catch (error) {
        console.error("Delete Housekeeping Error:", error);
        res.redirect(
            `${BASE_URL}?error=${encodeURIComponent("Unable to delete housekeeping task.")}`
        );
    }
};
