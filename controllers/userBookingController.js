
import mongoose from "mongoose";
import Room from "../models/Room.js";
import Booking from "../models/Booking.js";


// Booking home page
export const getBookingHome = (req, res) => {
    res.render("user/booking/index", {
        title: "Royal Hotel | Room Booking"
    });
};


// Open booking form
export const getBookingForm = async (req, res) => {
    try {
        const room = await Room.findById(req.params.roomId);

        if (!room || room.status !== "Available") {
            return res.redirect(
                "/user/rooms?error=Room is not available"
            );
        }

        return res.render("user/booking/booking-form", {
            title: "Royal Hotel | Booking Form",
            room,
            error: null,
            formData: {}
        });

    } catch (error) {
        console.error("Get Booking Form Error:", error);
        return res.status(500).send("Unable to open booking form.");
    }
};


// Create new booking
export const createUserBooking = async (req, res) => {
    try {
        const {
            roomId,
            guestName,
            guestEmail,
            guestPhone,
            checkIn,
            checkOut,
            adults,
            children,
            specialRequest
        } = req.body;

        const formData = req.body;

        const room = await Room.findById(roomId);

        if (!room || room.status !== "Available") {
            return res.status(400).render(
                "user/booking/booking-form",
                {
                    title: "Royal Hotel | Booking Form",
                    room,
                    error: "This room is not available.",
                    formData
                }
            );
        }

        if (
            !guestName?.trim() ||
            !guestPhone?.trim() ||
            !checkIn ||
            !checkOut
        ) {
            return res.status(400).render(
                "user/booking/booking-form",
                {
                    title: "Royal Hotel | Booking Form",
                    room,
                    error: "Please complete all required fields.",
                    formData
                }
            );
        }

        if (guestEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
            return res.status(400).render(
                "user/booking/booking-form",
                {
                    title: "Royal Hotel | Booking Form",
                    room,
                    error: "Please enter a valid email address.",
                    formData
                }
            );
        }

        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);

        if (
            Number.isNaN(checkInDate.getTime()) ||
            Number.isNaN(checkOutDate.getTime()) ||
            checkOutDate <= checkInDate
        ) {
            return res.status(400).render(
                "user/booking/booking-form",
                {
                    title: "Royal Hotel | Booking Form",
                    room,
                    error: "Please select a valid check-in and check-out date.",
                    formData
                }
            );
        }

        const adultCount = Number(adults || 1);
        const childCount = Number(children || 0);

        if (
            !Number.isInteger(adultCount) ||
            !Number.isInteger(childCount) ||
            adultCount < 1 ||
            childCount < 0 ||
            adultCount + childCount > Number(room.capacity)
        ) {
            return res.status(400).render(
                "user/booking/booking-form",
                {
                    title: "Royal Hotel | Booking Form",
                    room,
                    error: `Guest count must be between 1 and ${room.capacity}.`,
                    formData
                }
            );
        }

        // Check overlapping bookings for this room
        const existingBooking = await Booking.findOne({
            roomNumber: String(room.roomNumber).trim(),
            bookingStatus: {
                $nin: ["Cancelled", "Checked Out"]
            },
            checkIn: {
                $lt: checkOutDate
            },
            checkOut: {
                $gt: checkInDate
            }
        });

        if (existingBooking) {
            return res.status(409).render(
                "user/booking/booking-form",
                {
                    title: "Royal Hotel | Booking Form",
                    room,
                    error: "This room is already booked for the selected dates. Please choose other dates.",
                    formData
                }
            );
        }

        // Calculate total price
        const millisecondsPerDay = 1000 * 60 * 60 * 24;

        const nights = Math.ceil(
            (checkOutDate - checkInDate) / millisecondsPerDay
        );

        const totalAmount = nights * Number(room.pricePerNight);

        if (!Number.isFinite(totalAmount) || totalAmount < 0) {
            throw new Error("Invalid booking amount.");
        }

        // Save booking in MongoDB
        const booking = new Booking({
            room: room._id,
            guestName: guestName.trim(),
            guestEmail: guestEmail?.trim().toLowerCase() || "",
            guestPhone: guestPhone.trim(),
            roomNumber: String(room.roomNumber),
            roomType: room.roomType,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            adults: adultCount,
            children: childCount,
            totalAmount,
            paymentStatus: "Unpaid",
            bookingStatus: "Pending",
            specialRequest: specialRequest?.trim() || ""
        });

        await booking.save();

        return res.redirect(
            `/user/booking/confirmation/${encodeURIComponent(booking.bookingId)}`
        );

    } catch (error) {
        console.error("Create User Booking Error:", error);

        if (error.code === 11000) {
            return res.status(409).send(
                "Booking number conflict. Please submit your booking again."
            );
        }

        return res.status(500).send(
            "Unable to complete your booking. Please check the server error."
        );
    }
};


// Booking confirmation page
export const getBookingConfirmation = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            bookingId: req.params.bookingId
        }).populate("room");

        if (!booking) {
            return res.status(404).send("Booking not found.");
        }

        return res.render("user/booking/confirmation", {
            title: "Royal Hotel | Booking Confirmation",
            booking
        });

    } catch (error) {
        console.error("Booking Confirmation Error:", error);
        return res.status(500).send("Unable to load booking confirmation.");
    }
};
