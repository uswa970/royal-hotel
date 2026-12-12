import express from "express";

import {
    getBookings,
    getBookingDetails,
    deleteBooking
} from "../controllers/bookingController.js";

const router = express.Router();

// Show all bookings
router.get("/", getBookings);

// View booking details
router.get("/details/:id", getBookingDetails);

// Delete booking
router.post("/delete/:id", deleteBooking);

export default router;