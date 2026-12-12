
import Room from "./Room.js";
import Booking from "./Booking.js";

class RoomCategory {

    static async getAllCategories() {

        if (typeof Room.find !== "function") {
            throw new Error("Room model import is incorrect.");
        }

        if (typeof Booking.find !== "function") {
            throw new Error("Booking model import is incorrect.");
        }

        const [rooms, bookings] = await Promise.all([
            Room.find().sort({ createdAt: -1 }).lean(),
            Booking.find().sort({ createdAt: -1 }).lean()
        ]);

        // No rooms means no categories.
        if (!rooms.length) {
            return [];
        }

        const categoryMap = new Map();
        const roomCategoryMap = new Map();

        // Categories are created only from actual Room records.
        for (const room of rooms) {

            const name = String(room.roomType || "Other").trim();

            if (!categoryMap.has(name)) {
                categoryMap.set(name, {
                    categoryName: name,
                    totalRooms: 0,
                    availableRooms: 0,
                    occupiedRooms: 0,
                    reservedRooms: 0,
                    maintenanceRooms: 0,
                    price: 0,
                    minPrice: null,
                    maxPrice: 0,
                    customerCount: 0,
                    bookingCount: 0,
                    revenue: 0,
                    customers: []
                });
            }

            const category = categoryMap.get(name);

            category.totalRooms++;

            if (room.status === "Available") category.availableRooms++;
            if (room.status === "Occupied") category.occupiedRooms++;
            if (room.status === "Reserved") category.reservedRooms++;
            if (room.status === "Maintenance") category.maintenanceRooms++;

            const price = Number(room.pricePerNight || 0);

            category.minPrice =
                category.minPrice === null
                    ? price
                    : Math.min(category.minPrice, price);

            category.maxPrice = Math.max(category.maxPrice, price);
            category.price = category.maxPrice;

            // Map room number to its actual room category.
            roomCategoryMap.set(
                String(room.roomNumber).trim().toLowerCase(),
                name
            );
        }

        // Add bookings only when their room exists in Room collection.
        for (const booking of bookings) {

            if (booking.bookingStatus === "Cancelled") {
                continue;
            }

            const roomNumber = String(
                booking.roomNumber || ""
            ).trim().toLowerCase();

            const categoryName = roomCategoryMap.get(roomNumber);

            // Ignore bookings without a matching room.
            if (!categoryName) continue;

            const category = categoryMap.get(categoryName);

            category.bookingCount++;

            category.revenue += Number(
                booking.totalAmount || 0
            );

            const customerKey = String(
                booking.guestEmail ||
                `${booking.guestName || "Guest"}-${booking.guestPhone || ""}`
            ).trim().toLowerCase();

            if (
                customerKey &&
                !category.customers.includes(customerKey)
            ) {
                category.customers.push(customerKey);
            }
        }

        return Array.from(categoryMap.values())
            .map(category => ({
                ...category,
                minPrice: category.minPrice ?? 0,
                customerCount: category.customers.length
            }))
            .sort((a, b) =>
                a.categoryName.localeCompare(b.categoryName)
            );
    }

    static async getCategoryDetails(categoryName) {

        const categories = await this.getAllCategories();

        const category = categories.find(item =>
            item.categoryName.toLowerCase() ===
            String(categoryName).trim().toLowerCase()
        );

        if (!category) return null;

        const rooms = await Room.find({
            roomType: category.categoryName
        })
            .sort({ roomNumber: 1 })
            .lean();

        const roomNumbers = rooms.map(room =>
            String(room.roomNumber).trim()
        );

        const bookings = roomNumbers.length
            ? await Booking.find({
                roomNumber: { $in: roomNumbers },
                bookingStatus: { $ne: "Cancelled" }
            })
                .sort({ createdAt: -1 })
                .lean()
            : [];

        const customerBookings = bookings.map(booking => ({
            _id: booking._id,
            customerName: booking.guestName || "Guest",
            customerEmail: booking.guestEmail || "",
            customerPhone: booking.guestPhone || "",
            bookingId: booking.bookingId || String(booking._id),
            roomNumber: booking.roomNumber || "-",
            roomType: category.categoryName,
            checkIn: booking.checkIn,
            checkOut: booking.checkOut,
            totalAmount: Number(booking.totalAmount || 0),
            bookingStatus: booking.bookingStatus || "Pending",
            paymentStatus: booking.paymentStatus || "Unpaid",
            createdAt: booking.createdAt
        }));

        const totalRevenue = customerBookings.reduce(
            (sum, booking) => sum + booking.totalAmount,
            0
        );

        const paidRevenue = customerBookings
            .filter(booking => booking.paymentStatus === "Paid")
            .reduce(
                (sum, booking) => sum + booking.totalAmount,
                0
            );

        return {
            ...category,
            rooms,
            customerBookings,
            totalRevenue,
            paidRevenue
        };
    }
}

export default RoomCategory;
