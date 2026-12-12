
import express from "express";

import {
    getUserEvents,
    getEventBookingForm,
    createEventBooking,
    getEventBookingConfirmation,
    getEventBookingDetails,
    getEditEventBooking,
    updateEventBooking
} from "../controllers/userEventController.js";

const router = express.Router();

router.get("/user/events", getUserEvents);

router.get("/user/events/book", getEventBookingForm);

router.post("/user/events/booking", createEventBooking);

router.get(
    "/user/events/confirmation/:id",
    getEventBookingConfirmation
);

router.get(
    "/user/events/detail/:id",
    getEventBookingDetails
);

router.get(
    "/user/events/edit/:id",
    getEditEventBooking
);

router.post(
    "/user/events/edit/:id",
    updateEventBooking
);

export default router;
