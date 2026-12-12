
import mongoose from "mongoose";
import Room from "../models/Room.js";

const BASE_URL = "/admin/rooms";

const roomTypes = [
    "Standard",
    "Deluxe",
    "Executive",
    "Suite",
    "Presidential"
];

const statuses = [
    "Available",
    "Occupied",
    "Reserved",
    "Maintenance"
];

const bedTypes = [
    "Single",
    "Double",
    "Queen",
    "King",
    "Twin"
];

// Get all rooms
export const getAllRooms = async (req, res) => {
    try {
        const rooms = await Room.find()
            .sort({ createdAt: -1 })
            .lean();

        const totalRooms = await Room.countDocuments();

        const availableRooms = await Room.countDocuments({
            status: "Available"
        });

        const occupiedRooms = await Room.countDocuments({
            status: "Occupied"
        });

        const reservedRooms = await Room.countDocuments({
            status: "Reserved"
        });

        res.render("admin/rooms/index", {
            rooms,
            totalRooms,
            availableRooms,
            occupiedRooms,
            reservedRooms,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get Rooms Error:", error);
        res.status(500).send("Unable to load rooms.");
    }
};


// Show Add Room Page
export const showAddRoom = (req, res) => {
    res.render("admin/rooms/add", {
        roomTypes,
        statuses,
        bedTypes,
        error: req.query.error || ""
    });
};


// Create Room
export const createRoom = async (req, res) => {
    try {
        const {
            roomNumber,
            roomType,
            floor,
            pricePerNight,
            capacity,
            bedType,
            description,
            amenities,
            imageUrl,
            status
        } = req.body;

        if (
            !roomNumber?.trim() ||
            !roomType ||
            floor === "" ||
            pricePerNight === "" ||
            capacity === ""
        ) {
            return res.redirect(
                `${BASE_URL}/add?error=${encodeURIComponent("Please fill all required fields.")}`
            );
        }

        if (
            !roomTypes.includes(roomType) ||
            !bedTypes.includes(bedType || "Double") ||
            !statuses.includes(status || "Available")
        ) {
            return res.redirect(
                `${BASE_URL}/add?error=${encodeURIComponent("Invalid room information.")}`
            );
        }

        const roomData = {
            roomNumber: roomNumber.trim(),
            roomType,
            floor: Number(floor),
            pricePerNight: Number(pricePerNight),
            capacity: Number(capacity),
            bedType: bedType || "Double",
            description: description || "",
            amenities: Array.isArray(amenities)
                ? amenities
                : amenities
                    ? [amenities]
                    : [],
            imageUrl: imageUrl || "",
            status: status || "Available"
        };

        if (
            !Number.isInteger(roomData.floor) ||
            roomData.floor < 0 ||
            !Number.isFinite(roomData.pricePerNight) ||
            roomData.pricePerNight < 0 ||
            !Number.isInteger(roomData.capacity) ||
            roomData.capacity < 1
        ) {
            return res.redirect(
                `${BASE_URL}/add?error=${encodeURIComponent("Please enter valid floor, price and capacity.")}`
            );
        }

        await Room.create(roomData);

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent("Room added successfully.")}`
        );

    } catch (error) {
        console.error("Create Room Error:", error);

        const message = error.code === 11000
            ? "This room number already exists."
            : error.message;

        res.redirect(
            `${BASE_URL}/add?error=${encodeURIComponent(message)}`
        );
    }
};


// Room Details
export const getRoomDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid room ID`);
        }

        const room = await Room.findById(id).lean();

        if (!room) {
            return res.redirect(`${BASE_URL}?error=Room not found`);
        }

        res.render("admin/rooms/details", { room });

    } catch (error) {
        console.error("Room Details Error:", error);
        res.status(500).send("Unable to load room details.");
    }
};


// Show Edit Room
export const showEditRoom = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid room ID`);
        }

        const room = await Room.findById(id).lean();

        if (!room) {
            return res.redirect(`${BASE_URL}?error=Room not found`);
        }

        res.render("admin/rooms/edit", {
            room,
            roomTypes,
            statuses,
            bedTypes,
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Show Edit Room Error:", error);
        res.status(500).send("Unable to open edit room page.");
    }
};


// Update Room
export const updateRoom = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid room ID`);
        }

        const {
            roomNumber,
            roomType,
            floor,
            pricePerNight,
            capacity,
            bedType,
            description,
            amenities,
            imageUrl,
            status
        } = req.body;

        if (
            !roomNumber?.trim() ||
            !roomTypes.includes(roomType) ||
            !bedTypes.includes(bedType || "Double") ||
            !statuses.includes(status)
        ) {
            return res.redirect(
                `${BASE_URL}/${id}/edit?error=${encodeURIComponent("Please enter valid room information.")}`
            );
        }

        const updateData = {
            roomNumber: roomNumber.trim(),
            roomType,
            floor: Number(floor),
            pricePerNight: Number(pricePerNight),
            capacity: Number(capacity),
            bedType: bedType || "Double",
            description: description || "",
            amenities: Array.isArray(amenities)
                ? amenities
                : amenities
                    ? [amenities]
                    : [],
            imageUrl: imageUrl || "",
            status
        };

        if (
            !Number.isInteger(updateData.floor) ||
            updateData.floor < 0 ||
            !Number.isFinite(updateData.pricePerNight) ||
            updateData.pricePerNight < 0 ||
            !Number.isInteger(updateData.capacity) ||
            updateData.capacity < 1
        ) {
            return res.redirect(
                `${BASE_URL}/${id}/edit?error=${encodeURIComponent("Invalid floor, price or capacity.")}`
            );
        }

        const updatedRoom = await Room.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedRoom) {
            return res.redirect(`${BASE_URL}?error=Room not found`);
        }

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent("Room updated successfully.")}`
        );

    } catch (error) {
        console.error("Update Room Error:", error);

        const message = error.code === 11000
            ? "This room number already exists."
            : error.message;

        res.redirect(
            `${BASE_URL}/${req.params.id}/edit?error=${encodeURIComponent(message)}`
        );
    }
};


// Delete Room
export const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.redirect(`${BASE_URL}?error=Invalid room ID`);
        }

        const deletedRoom = await Room.findByIdAndDelete(id);

        if (!deletedRoom) {
            return res.redirect(`${BASE_URL}?error=Room not found`);
        }

        res.redirect(
            `${BASE_URL}?success=${encodeURIComponent("Room deleted successfully.")}`
        );

    } catch (error) {
        console.error("Delete Room Error:", error);
        res.redirect(
            `${BASE_URL}?error=${encodeURIComponent("Unable to delete room.")}`
        );
    }
};
