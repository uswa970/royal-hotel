
import express from "express";

import {
    getBookingHome,
    getBookingForm,
    createUserBooking,
    getBookingConfirmation
} from "../controllers/userBookingController.js";

const router = express.Router();

router.get("/user/booking", getBookingHome);

router.get(
    "/user/booking/form/:roomId",
    getBookingForm
);

router.post(
    "/user/booking/create",
    createUserBooking
);

router.get(
    "/user/booking/confirmation/:bookingId",
    getBookingConfirmation
);

export default router;
