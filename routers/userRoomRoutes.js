
import express from "express";

import {
    getUserRooms,
    getUserRoomDetails,
    getRoomBooking,
    createRoomBooking,
    findBookingForEdit,
    updateRoomBooking
} from "../controllers/userRoomController.js";

const router = express.Router();

// USER ROOMS
router.get("/user/rooms", getUserRooms);

// ROOM DETAILS
router.get("/user/rooms/detail/:id", getUserRoomDetails);

// OPEN BOOKING FORM
router.get("/user/rooms/book/:id", getRoomBooking);

// CREATE BOOKING
router.post("/user/rooms/book/:id", createRoomBooking);

// FIND BOOKING USING BOOKING ID AND PHONE
router.post("/user/rooms/booking/find", findBookingForEdit);

// UPDATE VERIFIED BOOKING
router.post(
    "/user/rooms/booking/:bookingId/edit",
    updateRoomBooking
);

export default router;
