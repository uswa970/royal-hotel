
import express from "express";

import {
    getParkingBookingPage,
    createParkingBooking,
    getUserParkingDetail,
    getUserParkingEdit,
    updateUserParking,
    deleteUserParking,
    getAllParkingOrders,
    getParkingOrderDetail,
    updateParkingOrder,
    deleteParkingOrder
} from "../controllers/parkingController.js";

const router = express.Router();

// USER PARKING
router.get("/user/parking", getParkingBookingPage);
router.post("/user/parking/book", createParkingBooking);

router.get("/user/parking/view/:id", getUserParkingDetail);
router.get("/user/parking/edit/:id", getUserParkingEdit);
router.post("/user/parking/edit/:id", updateUserParking);
router.post("/user/parking/delete/:id", deleteUserParking);

// ADMIN PARKING
router.get("/admin/parking", getAllParkingOrders);
router.get("/admin/parking/:id", getParkingOrderDetail);
router.post("/admin/parking/edit/:id", updateParkingOrder);
router.post("/admin/parking/delete/:id", deleteParkingOrder);

export default router;
