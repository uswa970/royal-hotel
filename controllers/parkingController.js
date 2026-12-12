
import mongoose from "mongoose";
import Parking from "../models/Parking.js";

const USER_URL = "/user/parking";
const ADMIN_URL = "/admin/parking";

const allowedTypes = ["Car", "Bike", "SUV", "Van", "Other"];
const allowedStatuses = ["Parked", "Exited", "Cancelled"];

const isValidTime = (time) =>
    /^([01]\d|2[0-3]):[0-5]\d$/.test(time || "");

const validDate = (value) => {
    if (!value) return null;

    const date = new Date(`${value}T00:00:00`);

    return Number.isNaN(date.getTime()) ? null : date;
};

const redirectUserError = (res, message) =>
    res.redirect(`${USER_URL}?error=${encodeURIComponent(message)}`);

const redirectAdminError = (res, message) =>
    res.redirect(`${ADMIN_URL}?error=${encodeURIComponent(message)}`);

// USER: Parking form and registered parking list
export const getParkingBookingPage = async (req, res) => {
    try {
        const parkingOrders = await Parking.find()
            .sort({ createdAt: -1 });

        return res.render("user/parking/index", {
            title: "Vehicle Parking | Royal Hotel",
            parkingOrders,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get User Parking Error:", error);
        return res.status(500).send("Unable to load parking page.");
    }
};

// USER: Register vehicle
export const createParkingBooking = async (req, res) => {
    try {
        const {
            customerName,
            phone,
            email,
            vehicleType,
            vehicleNumber,
            parkingDate,
            arrivalTime,
            instructions
        } = req.body;

        if (
            !customerName?.trim() ||
            !phone?.trim() ||
            !vehicleType ||
            !vehicleNumber?.trim() ||
            !parkingDate ||
            !arrivalTime
        ) {
            return redirectUserError(res, "Please fill all required fields.");
        }

        if (!allowedTypes.includes(vehicleType)) {
            return redirectUserError(res, "Invalid vehicle type.");
        }

        const date = validDate(parkingDate);

        if (!date) {
            return redirectUserError(res, "Invalid parking date.");
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (date < today) {
            return redirectUserError(res, "Past dates are not allowed.");
        }

        if (!isValidTime(arrivalTime)) {
            return redirectUserError(res, "Invalid arrival time.");
        }

        const parkingOrder = await Parking.create({
            customerName: customerName.trim(),
            phone: phone.trim(),
            email: email?.trim() || "",
            vehicleType,
            vehicleNumber: vehicleNumber.trim().toUpperCase(),
            parkingDate: date,
            arrivalTime,
            instructions: instructions?.trim() || "",
            status: "Parked",
            parkingFee: 0
        });

        console.log("Parking record created:", parkingOrder.parkingId);

        return res.redirect(
            `${USER_URL}?success=${encodeURIComponent(
                `Vehicle registered successfully. Parking ID: ${parkingOrder.parkingId}`
            )}`
        );

    } catch (error) {
        console.error("Create Parking Record Error:", error);

        const message = error.name === "ValidationError"
            ? Object.values(error.errors).map(e => e.message).join(", ")
            : "Unable to register vehicle.";

        return redirectUserError(res, message);
    }
};

// USER: View parking record
export const getUserParkingDetail = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return redirectUserError(res, "Invalid parking record ID.");
        }

        const parkingOrder = await Parking.findById(id);

        if (!parkingOrder) {
            return redirectUserError(res, "Parking record not found.");
        }

        return res.render("user/parking/detail", {
            title: "Parking Details | Royal Hotel",
            parkingOrder,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("User Parking Detail Error:", error);
        return res.status(500).send("Unable to load parking details.");
    }
};

// USER: Edit form
export const getUserParkingEdit = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return redirectUserError(res, "Invalid parking record ID.");
        }

        const parkingOrder = await Parking.findById(id);

        if (!parkingOrder) {
            return redirectUserError(res, "Parking record not found.");
        }

        if (parkingOrder.status !== "Parked") {
            return redirectUserError(
                res,
                "Only currently parked vehicles can be edited."
            );
        }

        return res.render("user/parking/edit", {
            title: "Edit Parking | Royal Hotel",
            parkingOrder,
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("User Parking Edit Page Error:", error);
        return res.status(500).send("Unable to load edit page.");
    }
};

// USER: Update parking record
export const updateUserParking = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return redirectUserError(res, "Invalid parking record ID.");
        }

        const parkingOrder = await Parking.findById(id);

        if (!parkingOrder) {
            return redirectUserError(res, "Parking record not found.");
        }

        if (parkingOrder.status !== "Parked") {
            return redirectUserError(
                res,
                "Only currently parked vehicles can be edited."
            );
        }

        const {
            customerName,
            phone,
            email,
            vehicleType,
            vehicleNumber,
            parkingDate,
            arrivalTime,
            instructions
        } = req.body;

        if (
            !customerName?.trim() ||
            !phone?.trim() ||
            !vehicleType ||
            !vehicleNumber?.trim() ||
            !parkingDate ||
            !arrivalTime
        ) {
            return res.redirect(
                `${USER_URL}/edit/${id}?error=${encodeURIComponent(
                    "Please fill all required fields."
                )}`
            );
        }

        if (!allowedTypes.includes(vehicleType)) {
            return res.redirect(
                `${USER_URL}/edit/${id}?error=Invalid%20vehicle%20type.`
            );
        }

        const date = validDate(parkingDate);

        if (!date) {
            return res.redirect(
                `${USER_URL}/edit/${id}?error=Invalid%20parking%20date.`
            );
        }

        if (!isValidTime(arrivalTime)) {
            return res.redirect(
                `${USER_URL}/edit/${id}?error=Invalid%20arrival%20time.`
            );
        }

        parkingOrder.customerName = customerName.trim();
        parkingOrder.phone = phone.trim();
        parkingOrder.email = email?.trim() || "";
        parkingOrder.vehicleType = vehicleType;
        parkingOrder.vehicleNumber = vehicleNumber.trim().toUpperCase();
        parkingOrder.parkingDate = date;
        parkingOrder.arrivalTime = arrivalTime;
        parkingOrder.instructions = instructions?.trim() || "";

        await parkingOrder.save();

        return res.redirect(
            `${USER_URL}/view/${id}?success=${encodeURIComponent(
                "Parking record updated successfully."
            )}`
        );

    } catch (error) {
        console.error("Update User Parking Error:", error);

        return res.redirect(
            `${USER_URL}/edit/${req.params.id}?error=${encodeURIComponent(
                "Unable to update parking record."
            )}`
        );
    }
};

// USER: Delete parking record
export const deleteUserParking = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return redirectUserError(res, "Invalid parking record ID.");
        }

        const deleted = await Parking.findByIdAndDelete(id);

        if (!deleted) {
            return redirectUserError(res, "Parking record not found.");
        }

        return res.redirect(
            `${USER_URL}?success=${encodeURIComponent(
                "Parking record deleted successfully."
            )}`
        );

    } catch (error) {
        console.error("Delete User Parking Error:", error);
        return redirectUserError(res, "Unable to delete parking record.");
    }
};

// ADMIN: All parking records
export const getAllParkingOrders = async (req, res) => {
    try {
        const parkingOrders = await Parking.find()
            .sort({ createdAt: -1 });

        const stats = {
            total: await Parking.countDocuments(),
            parked: await Parking.countDocuments({ status: "Parked" }),
            exited: await Parking.countDocuments({ status: "Exited" }),
            cancelled: await Parking.countDocuments({ status: "Cancelled" })
        };

        return res.render("admin/parking/index", {
            title: "Parking Records | Royal Hotel",
            parkingOrders,
            stats,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get Admin Parking Error:", error);
        return res.status(500).send("Unable to load parking records.");
    }
};

// ADMIN: Parking details
export const getParkingOrderDetail = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return redirectAdminError(res, "Invalid parking record ID.");
        }

        const parkingOrder = await Parking.findById(req.params.id);

        if (!parkingOrder) {
            return redirectAdminError(res, "Parking record not found.");
        }

        return res.render("admin/parking/detail", {
            title: "Parking Details | Royal Hotel",
            parkingOrder,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Admin Parking Detail Error:", error);
        return res.status(500).send("Unable to load parking details.");
    }
};

// ADMIN: Update status, fee and departure time
export const updateParkingOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, parkingFee, departureTime } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return redirectAdminError(res, "Invalid parking record ID.");
        }

        if (!allowedStatuses.includes(status)) {
            return res.redirect(`${ADMIN_URL}/${id}?error=Invalid%20status.`);
        }

        const fee = Number(parkingFee);

        if (parkingFee === "" || !Number.isFinite(fee) || fee < 0) {
            return res.redirect(`${ADMIN_URL}/${id}?error=Invalid%20parking%20fee.`);
        }

        if (departureTime && !isValidTime(departureTime)) {
            return res.redirect(`${ADMIN_URL}/${id}?error=Invalid%20departure%20time.`);
        }

        const update = {
            status,
            parkingFee: fee
        };

        if (departureTime) {
            update.departureTime = departureTime;
        }

        const updated = await Parking.findByIdAndUpdate(
            id,
            update,
            { new: true, runValidators: true }
        );

        if (!updated) {
            return redirectAdminError(res, "Parking record not found.");
        }

        return res.redirect(
            `${ADMIN_URL}/${id}?success=${encodeURIComponent(
                "Parking record updated successfully."
            )}`
        );

    } catch (error) {
        console.error("Update Admin Parking Error:", error);
        return res.redirect(
            `${ADMIN_URL}/${req.params.id}?error=Unable%20to%20update%20record.`
        );
    }
};

// ADMIN: Delete record
export const deleteParkingOrder = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return redirectAdminError(res, "Invalid parking record ID.");
        }

        const deleted = await Parking.findByIdAndDelete(id);

        if (!deleted) {
            return redirectAdminError(res, "Parking record not found.");
        }

        return res.redirect(
            `${ADMIN_URL}?success=${encodeURIComponent(
                "Parking record deleted successfully."
            )}`
        );

    } catch (error) {
        console.error("Delete Admin Parking Error:", error);
        return redirectAdminError(res, "Unable to delete parking record.");
    }
};
