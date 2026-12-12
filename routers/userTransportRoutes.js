
import express from "express";

import {
    getUserTransport,
    showTransportBooking,
    bookTransport
} from "../controllers/userTransportController.js";

const router = express.Router();

router.get("/user/transport", getUserTransport);
router.get("/user/transport/book/:id", showTransportBooking);
router.post("/user/transport/book/:id", bookTransport);

export default router;
