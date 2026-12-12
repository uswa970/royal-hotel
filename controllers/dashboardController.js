
import Room from "../models/Room.js";
import Booking from "../models/Booking.js";
import Customer from "../models/Customer.js";
import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import FoodOrder from "../models/FoodOrder.js";
import EventBooking from "../models/EventBooking.js";
import Facility from "../models/Facility.js";
import Payment from "../models/Payment.js";
import Attendance from "../models/Attendance.js";
import Review from "../models/Review.js";

export const getDashboard = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const [
            totalRooms,
            totalBookings,
            totalCustomers,
            totalEmployees,
            totalDepartments,
            totalFoodOrders,
            totalEvents,
            totalFacilities,
            totalPayments,
            totalAttendance,
            recentBookings,
            recentFoodOrders,
            paidBookings,
            pendingBookings,
            confirmedBookings,
            cancelledBookings,
            activeEmployees,
            activeCustomers,
            operationalRooms,
            bookedRoomNumbers,

            // Review statistics
            totalReviews,
            reviewRatingStats
        ] = await Promise.all([

            Room.countDocuments(),

            Booking.countDocuments(),

            Customer.countDocuments(),

            Employee.countDocuments(),

            Department.countDocuments(),

            FoodOrder.countDocuments(),

            EventBooking.countDocuments(),

            Facility.countDocuments(),

            Payment.countDocuments(),

            Attendance.countDocuments(),

            Booking.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            FoodOrder.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            Booking.find({ paymentStatus: "Paid" })
                .select("totalAmount")
                .lean(),

            Booking.countDocuments({
                bookingStatus: "Pending"
            }),

            Booking.countDocuments({
                bookingStatus: "Confirmed"
            }),

            Booking.countDocuments({
                bookingStatus: "Cancelled"
            }),

            Employee.countDocuments({
                status: "Active"
            }),

            Customer.countDocuments({
                status: "Active"
            }),

            Room.countDocuments({
                status: "Available"
            }),

            Booking.distinct("roomNumber", {
                bookingStatus: {
                    $nin: ["Cancelled", "Checked Out"]
                },
                checkIn: { $lt: tomorrow },
                checkOut: { $gt: today }
            }),

            // Total customer reviews
            Review.countDocuments(),

            // Rating breakdown
            Review.aggregate([
                {
                    $match: {
                        rating: {
                            $gte: 1,
                            $lte: 5
                        }
                    }
                },
                {
                    $group: {
                        _id: "$rating",
                        count: { $sum: 1 },
                        totalRating: { $sum: "$rating" }
                    }
                }
            ])
        ]);

        // Rooms already booked for today
        const bookedRoomSet = new Set(
            bookedRoomNumbers.map(number =>
                String(number).trim()
            )
        );

        // Available rooms for today
        const availableRoomsToday = Math.max(
            0,
            operationalRooms - bookedRoomSet.size
        );

        // Rooms not available today
        const unavailableRoomsToday = Math.max(
            0,
            totalRooms - availableRoomsToday
        );

        // Calculate total revenue from paid bookings
        const totalRevenue = paidBookings.reduce(
            (total, booking) => {
                return total + (
                    Number(booking.totalAmount) || 0
                );
            },
            0
        );

        // Review rating statistics
        const ratings = {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0
        };

        let totalRating = 0;

        reviewRatingStats.forEach(item => {
            const star = Number(item._id);

            if (star >= 1 && star <= 5) {
                ratings[star] = item.count;
                totalRating += item.totalRating;
            }
        });

        // Calculate average rating
        const averageRating = totalReviews > 0
            ? Number((totalRating / totalReviews).toFixed(1))
            : 0;

        return res.render("admin/dashboard", {

            title: "Admin Dashboard | Royal Hotel",

            // Main statistics
            totalRooms,
            totalBookings,
            totalCustomers,
            totalEmployees,
            totalDepartments,
            totalFoodOrders,
            totalEvents,
            totalFacilities,
            totalPayments,
            totalAttendance,

            // Room availability
            availableRoomsToday,
            unavailableRoomsToday,

            // Revenue
            totalRevenue,

            // Booking statistics
            pendingBookings,
            confirmedBookings,
            cancelledBookings,

            // Active records
            activeEmployees,
            activeCustomers,

            // Recent records
            recentBookings,
            recentFoodOrders,

            // Customer Reviews
            totalReviews,
            averageRating,
            ratings

        });

    } catch (error) {

        console.error("Dashboard Error:", error);

        return res.status(500).send(
            "Dashboard Error: " + error.message
        );
    }
};
