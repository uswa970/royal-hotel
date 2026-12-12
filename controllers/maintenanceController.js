import Maintenance from "../models/Maintenance.js";

const BASE_URL = "/admin/maintenance";

// Show all maintenance records
export const getAllMaintenance = async (req, res) => {
    try {
        const maintenanceRecords = await Maintenance.find()
            .sort({ createdAt: -1 });

        let editingMaintenance = null;

        if (req.query.edit) {
            editingMaintenance = await Maintenance.findById(req.query.edit);
        }

        const stats = {
            total: await Maintenance.countDocuments(),

            pending: await Maintenance.countDocuments({
                status: "Pending"
            }),

            inProgress: await Maintenance.countDocuments({
                status: "In Progress"
            }),

            completed: await Maintenance.countDocuments({
                status: "Completed"
            })
        };

        res.render("admin/maintenance/index", {
            title: "Maintenance Management | Royal Hotel",
            maintenanceRecords,
            editingMaintenance,
            stats,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Maintenance List Error:", error);

        res.status(500).send("Unable to load maintenance records.");
    }
};


// Add new maintenance record
export const addMaintenance = async (req, res) => {
    try {
        const {
            roomNumber,
            issueTitle,
            description,
            priority,
            assignedTo,
            status,
            scheduledDate,
            cost
        } = req.body;

        if (!roomNumber?.trim() || !issueTitle?.trim()) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent(
                    "Room number and issue title are required."
                )}`
            );
        }

        await Maintenance.create({
            roomNumber,
            issueTitle,
            description,
            priority,
            assignedTo,
            status,
            scheduledDate: scheduledDate || null,
            cost: Number(cost) || 0
        });

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent(
                "Maintenance record added successfully."
            )}`
        );

    } catch (error) {
        console.error("Add Maintenance Error:", error);

        res.redirect(
            `${BASE_URL}?error=${encodeURIComponent(
                "Unable to add maintenance record."
            )}`
        );
    }
};


// Update maintenance record
export const updateMaintenance = async (req, res) => {
    try {
        const {
            roomNumber,
            issueTitle,
            description,
            priority,
            assignedTo,
            status,
            scheduledDate,
            cost
        } = req.body;

        if (!roomNumber?.trim() || !issueTitle?.trim()) {
            return res.redirect(
                `${BASE_URL}?edit=${req.params.id}&error=${encodeURIComponent(
                    "Room number and issue title are required."
                )}`
            );
        }

        const updatedRecord = await Maintenance.findByIdAndUpdate(
            req.params.id,
            {
                roomNumber,
                issueTitle,
                description,
                priority,
                assignedTo,
                status,
                scheduledDate: scheduledDate || null,
                cost: Number(cost) || 0
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedRecord) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent(
                    "Maintenance record not found."
                )}`
            );
        }

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent(
                "Maintenance record updated successfully."
            )}`
        );

    } catch (error) {
        console.error("Update Maintenance Error:", error);

        res.redirect(
            `${BASE_URL}?error=${encodeURIComponent(
                "Unable to update maintenance record."
            )}`
        );
    }
};


// Delete maintenance record
export const deleteMaintenance = async (req, res) => {
    try {
        const deletedRecord = await Maintenance.findByIdAndDelete(
            req.params.id
        );

        if (!deletedRecord) {
            return res.redirect(
                `${BASE_URL}?error=${encodeURIComponent(
                    "Maintenance record not found."
                )}`
            );
        }

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent(
                "Maintenance record deleted successfully."
            )}`
        );

    } catch (error) {
        console.error("Delete Maintenance Error:", error);

        res.redirect(
            `${BASE_URL}?error=${encodeURIComponent(
                "Unable to delete maintenance record."
            )}`
        );
    }
};