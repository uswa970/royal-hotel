
import TransportVehicle from "../models/TransportVehicle.js";
import TransportBooking from "../models/TransportBooking.js";

export const getUserTransport = async (req, res) => {
    try {
        const vehicles = await TransportVehicle.find({
            status: "Available"
        }).sort({ category: 1, createdAt: -1 });

        res.render("user/transport/index", { vehicles });
    } catch (error) {
        console.error(error);
        res.status(500).send("Unable to load available vehicles");
    }
};

export const showTransportBooking = async (req, res) => {
    try {
        const vehicle = await TransportVehicle.findOne({
            _id: req.params.id,
            status: "Available"
        });

        if (!vehicle) {
            return res.status(404).send("Vehicle is not available");
        }

        res.render("user/transport/booking", {
            vehicle,
            error: req.query.error || ""
        });
    } catch (error) {
        res.status(400).send("Invalid vehicle");
    }
};

export const bookTransport = async (req, res) => {
    try {
        const {
            userName, phone, pickupLocation, destination,
            bookingDate, durationDays, paidAmount,
            paymentMethod, notes
        } = req.body;

        const vehicle = await TransportVehicle.findOne({
            _id: req.params.id,
            status: "Available"
        });

        if (!vehicle) {
            return res.status(404).send("Vehicle is not available");
        }

        const days = Number(durationDays);
        const paid = Number(paidAmount || 0);
        const total = vehicle.rentPerDay * days;

        if (
            !userName?.trim() ||
            !phone?.trim() ||
            !pickupLocation?.trim() ||
            !destination?.trim() ||
            !bookingDate ||
            !Number.isInteger(days) ||
            days < 1 ||
            !Number.isFinite(paid) ||
            paid < 0 ||
            paid > total ||
            new Date(bookingDate) < new Date(new Date().setHours(0, 0, 0, 0))
        ) {
            return res.redirect(
                `/user/transport/book/${vehicle._id}?error=${encodeURIComponent("Please check your booking details and payment amount")}`
            );
        }

        const remaining = total - paid;

        const paymentStatus = paid === 0
            ? "Unpaid"
            : paid === total
                ? "Paid"
                : "Partial";

        await TransportBooking.create({
            vehicle: vehicle._id,
            userName,
            phone,
            pickupLocation,
            destination,
            bookingDate: new Date(bookingDate),
            durationDays: days,
            totalAmount: total,
            paidAmount: paid,
            remainingAmount: remaining,
            paymentMethod: paymentMethod || "Cash",
            paymentStatus,
            notes
        });

        res.send(`
            <script>
                alert("Your transport booking has been submitted successfully. Admin will review it.");
                window.location.href = "/user/transport";
            </script>
        `);
    } catch (error) {
        console.error(error);
        res.status(500).send("Unable to submit transport booking");
    }
};
