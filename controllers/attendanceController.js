
import Attendance from "../models/Attendance.js";
import mongoose from "mongoose";

// ========================================
// SHOW ATTENDANCE PAGE
// ========================================

export const getAttendance = async (req, res) => {
    try {
        const { search = "", date = "" } = req.query;

        const filter = {};

        // Search Employee
        if (search.trim()) {
            filter.$or = [
                {
                    employeeName: {
                        $regex: search.trim(),
                        $options: "i"
                    }
                },
                {
                    employeeId: {
                        $regex: search.trim(),
                        $options: "i"
                    }
                }
            ];
        }

        // Filter by Date
        if (date) {
            const selectedDate = new Date(`${date}T00:00:00.000Z`);

            if (Number.isNaN(selectedDate.getTime())) {
                return res.status(400).send("Invalid date.");
            }

            const nextDate = new Date(selectedDate);
            nextDate.setUTCDate(nextDate.getUTCDate() + 1);

            filter.date = {
                $gte: selectedDate,
                $lt: nextDate
            };
        }

        // Get Attendance Records
        const attendance = await Attendance.find(filter)
            .sort({ date: -1, createdAt: -1 });

        // Total Statistics
        const [
            totalRecords,
            presentCount,
            absentCount,
            lateCount,
            halfDayCount
        ] = await Promise.all([
            Attendance.countDocuments(),
            Attendance.countDocuments({ status: "Present" }),
            Attendance.countDocuments({ status: "Absent" }),
            Attendance.countDocuments({ status: "Late" }),
            Attendance.countDocuments({ status: "Half Day" })
        ]);

        // Render Page
        res.render("admin/attendance/index", {
            attendance,
            search,
            selectedDate: date,
            totalRecords,
            presentCount,
            absentCount,
            lateCount,
            halfDayCount,
            error: null,
            success: null
        });

    } catch (error) {
        console.error("Attendance Page Error:", error);
        res.status(500).send("Unable to load attendance records.");
    }
};


// ========================================
// ADD ATTENDANCE
// ========================================

export const addAttendance = async (req, res) => {
    try {
        const {
            employeeName,
            employeeId,
            date,
            checkIn,
            checkOut,
            status,
            notes
        } = req.body;

        if (
            !employeeName?.trim() ||
            !employeeId?.trim() ||
            !date ||
            !status
        ) {
            return res.status(400).send("Please fill all required fields.");
        }

        const attendanceDate = new Date(`${date}T00:00:00.000Z`);

        if (Number.isNaN(attendanceDate.getTime())) {
            return res.status(400).send("Invalid attendance date.");
        }

        const allowedStatuses = [
            "Present",
            "Absent",
            "Late",
            "Half Day"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).send("Invalid attendance status.");
        }

        await Attendance.create({
            employeeName: employeeName.trim(),
            employeeId: employeeId.trim(),
            date: attendanceDate,
            checkIn: checkIn || "",
            checkOut: checkOut || "",
            status,
            notes: notes?.trim() || ""
        });

        res.redirect("/admin/attendance");

    } catch (error) {
        console.error("Add Attendance Error:", error);

        if (error.code === 11000) {
            return res.status(400).send(
                "Attendance for this employee and date already exists."
            );
        }

        res.status(500).send("Unable to add attendance.");
    }
};


// ========================================
// UPDATE ATTENDANCE
// ========================================

export const updateAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send("Invalid attendance ID.");
        }

        const {
            employeeName,
            employeeId,
            date,
            checkIn,
            checkOut,
            status,
            notes
        } = req.body;

        if (
            !employeeName?.trim() ||
            !employeeId?.trim() ||
            !date ||
            !status
        ) {
            return res.status(400).send("Please fill all required fields.");
        }

        const attendanceDate = new Date(`${date}T00:00:00.000Z`);

        if (Number.isNaN(attendanceDate.getTime())) {
            return res.status(400).send("Invalid attendance date.");
        }

        const allowedStatuses = [
            "Present",
            "Absent",
            "Late",
            "Half Day"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).send("Invalid attendance status.");
        }

        const updated = await Attendance.findByIdAndUpdate(
            id,
            {
                employeeName: employeeName.trim(),
                employeeId: employeeId.trim(),
                date: attendanceDate,
                checkIn: checkIn || "",
                checkOut: checkOut || "",
                status,
                notes: notes?.trim() || ""
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            return res.status(404).send("Attendance record not found.");
        }

        res.redirect("/admin/attendance");

    } catch (error) {
        console.error("Update Attendance Error:", error);

        if (error.code === 11000) {
            return res.status(400).send(
                "This employee already has attendance for that date."
            );
        }

        res.status(500).send("Unable to update attendance.");
    }
};


// ========================================
// DELETE ATTENDANCE
// ========================================

export const deleteAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send("Invalid attendance ID.");
        }

        const deleted = await Attendance.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).send("Attendance record not found.");
        }

        res.redirect("/admin/attendance");

    } catch (error) {
        console.error("Delete Attendance Error:", error);
        res.status(500).send("Unable to delete attendance.");
    }
};
