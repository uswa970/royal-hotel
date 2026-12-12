
import RoomCategory from "../models/RoomCategory.js";
import Room from "../models/Room.js";
import Booking from "../models/Booking.js";


// GET ALL ROOM CATEGORIES
export const getAllRoomCategories = async (req, res) => {
    try {
        const categories = await RoomCategory.getAllCategories();

        const search = String(req.query.search || "").trim();

        const filteredCategories = search
            ? categories.filter(category =>
                category.categoryName
                    .toLowerCase()
                    .includes(search.toLowerCase())
            )
            : categories;

        const totalRooms = categories.reduce(
            (sum, category) => sum + Number(category.totalRooms || 0), 0
        );

        const totalCustomers = categories.reduce(
            (sum, category) => sum + Number(category.customerCount || 0), 0
        );

        const totalBookings = categories.reduce(
            (sum, category) => sum + Number(category.bookingCount || 0), 0
        );

        const totalRevenue = categories.reduce(
            (sum, category) => sum + Number(category.revenue || 0), 0
        );

        res.render("admin/roomCategories/index", {
            title: "Room Categories | Royal Hotel",
            categories: filteredCategories,
            totalRooms,
            totalCategories: categories.length,
            totalCustomers,
            totalBookings,
            totalRevenue,
            search,
            error: req.query.error || "",
            success: req.query.success || ""
        });

    } catch (error) {
        console.error("Room Categories Error:", error);
        res.status(500).send("Room Categories Error: " + error.message);
    }
};


// ROOM CATEGORY DETAILS
export const getRoomCategoryDetails = async (req, res) => {
    try {
        const categoryName = req.params.categoryName;

        const category = await RoomCategory.getCategoryDetails(categoryName);

        if (!category) {
            return res.status(404).send("Room category not found.");
        }

        res.render("admin/roomCategories/detail", {
            title: "Room Category Details | Royal Hotel",
            category
        });

    } catch (error) {
        console.error("Room Category Details Error:", error);
        res.status(500).send(
            "Unable to load category details: " + error.message
        );
    }
};


// DELETE ROOM CATEGORY
export const deleteRoomCategory = async (req, res) => {
    try {
        const categoryName = String(
            req.params.categoryName || ""
        ).trim();

        if (!categoryName) {
            return res.redirect(
                "/admin/room-categories?error=" +
                encodeURIComponent("Invalid category name.")
            );
        }

        // Find rooms belonging to this category
        const rooms = await Room.find({
            roomType: categoryName
        }).select("roomNumber").lean();

        if (!rooms.length) {
            return res.redirect(
                "/admin/room-categories?error=" +
                encodeURIComponent("Room category not found.")
            );
        }

        const roomNumbers = rooms.map(room => room.roomNumber);

        // Preserve all booking history
        const existingBooking = await Booking.findOne({
            roomNumber: { $in: roomNumbers }
        }).select("_id").lean();

        if (existingBooking) {
            return res.redirect(
                "/admin/room-categories?error=" +
                encodeURIComponent(
                    "Cannot delete this category because its rooms have booking records."
                )
            );
        }

        // Delete rooms only if no bookings are linked
        const result = await Room.deleteMany({
            roomType: categoryName
        });

        return res.redirect(
            "/admin/room-categories?success=" +
            encodeURIComponent(
                `${categoryName} category deleted. ${result.deletedCount} room(s) removed.`
            )
        );

    } catch (error) {
        console.error("Delete Room Category Error:", error);

        return res.redirect(
            "/admin/room-categories?error=" +
            encodeURIComponent(error.message)
        );
    }
};
