
import EventBooking from "../models/EventBooking.js";

// GET: All Event Bookings
export const getUserEvents = async (req, res) => {
    try {
        const bookings = await EventBooking.find().sort({ createdAt: -1 });

        return res.render("user/events/index", {
            title: "Royal Hotel | Event Bookings",
            bookings,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get User Events Error:", error);
        return res.status(500).send("Unable to load event bookings.");
    }
};


// GET: Add Booking Form
export const getEventBookingForm = (req, res) => {
    return res.render("user/events/booking", {
        title: "Royal Hotel | Add Event Booking",
        error: req.query.error || ""
    });
};


// POST: Create Booking
export const createEventBooking = async (req, res) => {
    try {
        const {
            eventName,
            guestName,
            guestEmail,
            guestPhone,
            bookingDate,
            startTime,
            endTime,
            numberOfGuests,
            totalAmount,
            specialRequest
        } = req.body;

        if (
            !eventName?.trim() ||
            !guestName?.trim() ||
            !guestPhone?.trim() ||
            !bookingDate ||
            !startTime ||
            !endTime ||
            !numberOfGuests ||
            totalAmount === undefined ||
            totalAmount === ""
        ) {
            return res.redirect(
                "/user/events/book?error=Please fill all required fields"
            );
        }

        const guests = Number(numberOfGuests);
        const amount = Number(totalAmount);
        const eventDate = new Date(`${bookingDate}T00:00:00`);

        if (!Number.isInteger(guests) || guests < 1) {
            return res.redirect(
                "/user/events/book?error=Enter a valid guest quantity"
            );
        }

        if (!Number.isFinite(amount) || amount < 0) {
            return res.redirect(
                "/user/events/book?error=Enter a valid event amount"
            );
        }

        if (Number.isNaN(eventDate.getTime())) {
            return res.redirect(
                "/user/events/book?error=Invalid event date"
            );
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (eventDate < today) {
            return res.redirect(
                "/user/events/book?error=Event date cannot be in the past"
            );
        }

        if (endTime <= startTime) {
            return res.redirect(
                "/user/events/book?error=End time must be after start time"
            );
        }

        const booking = await EventBooking.create({
            eventName: eventName.trim(),
            guestName: guestName.trim(),
            guestEmail: guestEmail?.trim() || "",
            guestPhone: guestPhone.trim(),
            bookingDate: eventDate,
            startTime,
            endTime,
            numberOfGuests: guests,
            totalAmount: amount,
            specialRequest: specialRequest?.trim() || "",
            bookingStatus: "Pending"
        });

        return res.redirect(
            `/user/events/confirmation/${booking._id}`
        );

    } catch (error) {
        console.error("Create Event Booking Error:", error);

        if (error.name === "ValidationError") {
            const message = Object.values(error.errors)
                .map(item => item.message)
                .join(", ");

            return res.redirect(
                `/user/events/book?error=${encodeURIComponent(message)}`
            );
        }

        return res.redirect(
            "/user/events/book?error=Unable to create booking"
        );
    }
};


// GET: Booking Confirmation
export const getEventBookingConfirmation = async (req, res) => {
    try {
        const booking = await EventBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).send("Event booking not found.");
        }

        return res.render("user/events/confirmation", {
            title: "Royal Hotel | Booking Confirmation",
            booking
        });

    } catch (error) {
        console.error("Event Confirmation Error:", error);
        return res.status(500).send("Unable to load confirmation.");
    }
};


// GET: Booking Details
export const getEventBookingDetails = async (req, res) => {
    try {
        const booking = await EventBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).send("Event booking not found.");
        }

        return res.render("user/events/detail", {
            title: "Royal Hotel | Event Booking Details",
            booking
        });

    } catch (error) {
        console.error("Event Details Error:", error);
        return res.status(500).send("Unable to load event details.");
    }
};


// GET: Edit Booking
export const getEditEventBooking = async (req, res) => {
    try {
        const booking = await EventBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).send("Event booking not found.");
        }

        if (["Cancelled", "Completed"].includes(booking.bookingStatus)) {
            return res.redirect(`/user/events/detail/${booking._id}`);
        }

        return res.render("user/events/edit", {
            title: "Royal Hotel | Edit Event Booking",
            booking,
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Edit Event Booking Error:", error);
        return res.status(500).send("Unable to open edit booking.");
    }
};


// POST: Update Booking
export const updateEventBooking = async (req, res) => {
    try {
        const {
            eventName,
            guestName,
            guestEmail,
            guestPhone,
            bookingDate,
            startTime,
            endTime,
            numberOfGuests,
            totalAmount,
            specialRequest
        } = req.body;

        const booking = await EventBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).send("Event booking not found.");
        }

        if (["Cancelled", "Completed"].includes(booking.bookingStatus)) {
            return res.redirect(`/user/events/detail/${booking._id}`);
        }

        if (
            !eventName?.trim() ||
            !guestName?.trim() ||
            !guestPhone?.trim() ||
            !bookingDate ||
            !startTime ||
            !endTime ||
            !numberOfGuests ||
            totalAmount === undefined ||
            totalAmount === ""
        ) {
            return res.redirect(
                `/user/events/edit/${req.params.id}?error=Please fill all required fields`
            );
        }

        const guests = Number(numberOfGuests);
        const amount = Number(totalAmount);
        const eventDate = new Date(`${bookingDate}T00:00:00`);

        if (!Number.isInteger(guests) || guests < 1) {
            return res.redirect(
                `/user/events/edit/${req.params.id}?error=Invalid guest quantity`
            );
        }

        if (!Number.isFinite(amount) || amount < 0) {
            return res.redirect(
                `/user/events/edit/${req.params.id}?error=Invalid event amount`
            );
        }

        if (Number.isNaN(eventDate.getTime())) {
            return res.redirect(
                `/user/events/edit/${req.params.id}?error=Invalid event date`
            );
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (eventDate < today) {
            return res.redirect(
                `/user/events/edit/${req.params.id}?error=Event date cannot be in the past`
            );
        }

        if (endTime <= startTime) {
            return res.redirect(
                `/user/events/edit/${req.params.id}?error=End time must be after start time`
            );
        }

        booking.eventName = eventName.trim();
        booking.guestName = guestName.trim();
        booking.guestEmail = guestEmail?.trim() || "";
        booking.guestPhone = guestPhone.trim();
        booking.bookingDate = eventDate;
        booking.startTime = startTime;
        booking.endTime = endTime;
        booking.numberOfGuests = guests;
        booking.totalAmount = amount;
        booking.specialRequest = specialRequest?.trim() || "";
        booking.bookingStatus = "Pending";

        await booking.save();

        return res.redirect(`/user/events/detail/${booking._id}`);

    } catch (error) {
        console.error("Update Event Booking Error:", error);

        return res.redirect(
            `/user/events/edit/${req.params.id}?error=Unable to update booking`
        );
    }
};
