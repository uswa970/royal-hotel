
import Booking from "../models/Booking.js";
import Employee from "../models/Employee.js";
import FoodOrder from "../models/FoodOrder.js";

const getAmount = (value) => {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount : 0;
};

const getDate = (item) =>
    item.bookingDate || item.orderDate || item.createdAt || item.date || null;

const getRevenue = (item) =>
    getAmount(
        item.totalAmount ??
        item.totalPrice ??
        item.amount ??
        item.price ??
        item.grandTotal
    );

export const getReportsIndex = async (req, res) => {
    try {
        const [bookings, employees, foodOrders] = await Promise.all([
            Booking.find().lean(),
            Employee.find().lean(),
            FoodOrder.find().lean()
        ]);

        const bookingRevenue = bookings.reduce(
            (sum, item) => sum + getRevenue(item), 0
        );

        const foodRevenue = foodOrders.reduce(
            (sum, item) => sum + getRevenue(item), 0
        );

        res.render("admin/reports/index", {
            title: "Reports | Royal Hotel",
            totalBookings: bookings.length,
            totalEmployees: employees.length,
            totalFoodOrders: foodOrders.length,
            totalRevenue: bookingRevenue + foodRevenue
        });
    } catch (error) {
        console.error("Reports Dashboard Error:", error);
        res.status(500).send("Unable to load reports.");
    }
};

export const getBookingReport = async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ createdAt: -1 }).lean();

        const totalRevenue = bookings.reduce(
            (sum, item) => sum + getRevenue(item), 0
        );

        res.render("admin/reports/Booking", {
            title: "Booking Report | Royal Hotel",
            bookings,
            totalBookings: bookings.length,
            totalRevenue
        });
    } catch (error) {
        console.error("Booking Report Error:", error);
        res.status(500).send("Unable to load booking report.");
    }
};

export const getEmployeeReport = async (req, res) => {
    try {
        const employees = await Employee.find()
            .sort({ createdAt: -1 })
            .lean();

        res.render("admin/reports/Employee", {
            title: "Employee Report | Royal Hotel",
            employees,
            totalEmployees: employees.length
        });
    } catch (error) {
        console.error("Employee Report Error:", error);
        res.status(500).send("Unable to load employee report.");
    }
};

export const getFoodOrderReport = async (req, res) => {
    try {
        const foodOrders = await FoodOrder.find()
            .sort({ createdAt: -1 })
            .lean();

        const totalRevenue = foodOrders.reduce(
            (sum, item) => sum + getRevenue(item), 0
        );

        res.render("admin/reports/FoodOrder", {
            title: "Food Order Report | Royal Hotel",
            foodOrders,
            totalFoodOrders: foodOrders.length,
            totalRevenue
        });
    } catch (error) {
        console.error("Food Order Report Error:", error);
        res.status(500).send("Unable to load food order report.");
    }
};

export const getRevenueReport = async (req, res) => {
    try {
        const [bookings, foodOrders] = await Promise.all([
            Booking.find().lean(),
            FoodOrder.find().lean()
        ]);

        const bookingRevenue = bookings.reduce(
            (sum, item) => sum + getRevenue(item), 0
        );

        const foodRevenue = foodOrders.reduce(
            (sum, item) => sum + getRevenue(item), 0
        );

        res.render("admin/reports/Revenue", {
            title: "Revenue Report | Royal Hotel",
            bookingRevenue,
            foodRevenue,
            totalRevenue: bookingRevenue + foodRevenue,
            bookings,
            foodOrders
        });
    } catch (error) {
        console.error("Revenue Report Error:", error);
        res.status(500).send("Unable to load revenue report.");
    }
};
