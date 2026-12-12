
import express from "express";

import {
    getAllRooms,
    showAddRoom,
    createRoom,
    getRoomDetails,
    showEditRoom,
    updateRoom,
    deleteRoom
} from "../controllers/roomController.js";

const router = express.Router();

// Room Index
router.get("/admin/rooms", getAllRooms);

// Add Room
router.get("/admin/rooms/add", showAddRoom);
router.post("/admin/rooms/add", createRoom);

// Edit Room
router.get("/admin/rooms/:id/edit", showEditRoom);
router.post("/admin/rooms/:id/edit", updateRoom);

// Delete Room
router.post("/admin/rooms/:id/delete", deleteRoom);

// Details - keep last
router.get("/admin/rooms/:id", getRoomDetails);

export default router;
