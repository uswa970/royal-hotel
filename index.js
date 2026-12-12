
import express from "express";
import dotenv from "dotenv";
import path from "path";
import session from "express-session";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";

// ==========================================
// ADMIN ROUTERS
// ==========================================
import attendanceRouter from "./routers/attendanceRoutes.js";
import bookingRouter from "./routers/bookingRoutes.js";
import customerRouter from "./routers/customerRoutes.js";
import departmentRouter from "./routers/departmentRoutes.js";
import dashboardRouter from "./routers/dashboardRoutes.js";
import employeeRouter from "./routers/employeeRoutes.js";
import eventRoutes from "./routers/eventRoutes.js";
import expenseRoutes from "./routers/expenseRoutes.js";
import facilityRoutes from "./routers/facilityRoutes.js";
import foodCategoryRoutes from "./routers/foodCategoryRoutes.js";
import profileRouter from "./routers/profileRoutes.js";
import settingsRouter from "./routers/settingsRoutes.js";
import foodItemRouter from "./routers/foodItemRoutes.js";
import foodOrderRoutes from "./routers/foodOrderRoutes.js";
import housekeepingRoutes from "./routers/housekeepingRoutes.js";
import roomRoutes from "./routers/roomRoutes.js";
import kitchenRoutes from "./routers/kitchenRoutes.js";
import laundryRoutes from "./routers/laundryRoutes.js";
import maintenanceRoutes from "./routers/maintenanceRoutes.js";
import parkingRoutes from "./routers/parkingRoutes.js";
import paymentRoutes from "./routers/paymentRoutes.js";
import reportRoutes from "./routers/reportRoutes.js";
import roomCategoryRoutes from "./routers/roomCategoryRoutes.js";
import salaryRoutes from "./routers/salaryRoutes.js";
import supplierRoutes from "./routers/supplierRoutes.js";

// ==========================================
// USER ROUTERS
// ==========================================
import userRoutes from "./routers/userRoutes.js";
import userContactRoutes from "./routers/userContactRoutes.js";
import userRoomRoutes from "./routers/userRoomRoutes.js";
import userRoomServiceRoutes from "./routers/userRoomServiceRoutes.js";
import userBookingRoutes from "./routers/userBookingRoutes.js";
import userEventRoutes from "./routers/userEventRoutes.js";
import offerRoutes from "./routers/offerRoutes.js";
import reviewRoutes from "./routers/reviewRoutes.js";
import userFoodRoutes from "./routers/userFoodRoutes.js";

// USER FOOD ORDER ROUTER
import userFoodOrderRoutes from "./routers/userFoodOrderRoutes.js";

// ==========================================
// MIDDLEWARE
// ==========================================
import languageMiddleware from "./middleware/languageMiddleware.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 2009;

// ==========================================
// BASIC CONFIGURATION
// ==========================================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ==========================================
// BASIC MIDDLEWARE
// ==========================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

// ==========================================
// SESSION MIDDLEWARE
// FOOD CART + CUSTOMER ORDER SESSION
// ==========================================
app.use(session({
    secret: process.env.SESSION_SECRET || "royal-hotel-session-secret-change-this",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production"
    }
}));

// ==========================================
// CURRENT PATH
// ==========================================
app.use((req, res, next) => {
    res.locals.currentPath = req.path;
    next();
});

// ==========================================
// LANGUAGE MIDDLEWARE
// ==========================================
app.use(languageMiddleware);

// ==========================================
// WELCOME PAGE
// ==========================================
app.get("/", (req, res) => {
    res.redirect("/2009");
});

app.get("/2009", (req, res) => {
    res.render("index", {
        title: "Welcome to Royal Hotel"
    });
});

// ==========================================
// ADMIN DASHBOARD
// ==========================================
app.use("/admin", dashboardRouter);

// ==========================================
// ADMIN PROFILE & SETTINGS
// ==========================================
app.use("/admin/profile", profileRouter);
app.use("/admin/settings", settingsRouter);

// ==========================================
// ADMIN MODULE ROUTES
// ==========================================
app.use("/admin/attendance", attendanceRouter);
app.use("/admin/bookings", bookingRouter);
app.use("/admin/customers", customerRouter);
app.use("/admin/departments", departmentRouter);
app.use("/admin/employees", employeeRouter);
app.use("/admin/events", eventRoutes);
app.use("/admin/expenses", expenseRoutes);
app.use("/admin/facilities", facilityRoutes);
app.use("/admin/food-categories", foodCategoryRoutes);
app.use("/admin/food-items", foodItemRouter);

// Existing Admin Food Orders
app.use("/", foodOrderRoutes);

app.use("/", housekeepingRoutes);
app.use("/", roomRoutes);
app.use("/", kitchenRoutes);

// ==========================================
// OTHER ADMIN ROUTES
// ==========================================
app.use("/admin/maintenance", maintenanceRoutes);
app.use("/", parkingRoutes);
app.use("/", paymentRoutes);
app.use("/", reportRoutes);
app.use("/admin/room-categories", roomCategoryRoutes);
app.use("/", salaryRoutes);
app.use("/", supplierRoutes);
app.use("/", reviewRoutes);

// ==========================================
// USER GENERAL ROUTES
// ==========================================
app.use("/", userRoutes);
app.use("/", userContactRoutes);
app.use("/", userRoomRoutes);
app.use("/", userRoomServiceRoutes);
app.use("/", userBookingRoutes);
app.use("/", userEventRoutes);
app.use("/", offerRoutes);
app.use("/", userFoodRoutes);

// ==========================================
// USER FOOD ORDER ROUTES
// CART / CHECKOUT / MY ORDERS
// ==========================================
app.use("/", userFoodOrderRoutes);

// ==========================================
// LAUNDRY ROUTES
// USER ADD / ADMIN VIEW SAME DATABASE RECORDS
// ==========================================
app.use("/", laundryRoutes);

// ==========================================
// USER STATIC PAGES
// ==========================================
app.get("/user", (req, res) => {
    res.render("user/home", {
        title: "Royal Hotel - Home"
    });
});

app.get("/user/about", (req, res) => {
    res.render("user/about", {
        title: "Royal Hotel - About"
    });
});

app.get("/user/facilities", (req, res) => {
    res.render("user/facilities", {
        title: "Royal Hotel - Facilities"
    });
});

app.get("/user/rooms", (req, res) => {
    res.render("user/rooms", {
        title: "Royal Hotel - Rooms"
    });
});

app.get("/user/services", (req, res) => {
    res.render("user/services", {
        title: "Royal Hotel - Services"
    });
});

// Contact page is handled by userContactRoutes.js

// ==========================================
// HEALTH CHECK
// ==========================================
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Royal Hotel Server Running",
        port: PORT
    });
});

// ==========================================
// 404 HANDLER
// ==========================================
app.use((req, res) => {
    res.status(404).render("errors/404", {
        title: "404 - Page Not Found"
    });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================
app.use((err, req, res, next) => {
    console.error("Server Error:", err);

    res.status(500).render("errors/500", {
        title: "500 - Internal Server Error"
    });
});

// ==========================================
// DATABASE + SERVER START
// ==========================================
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Welcome: http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server Startup Failed:", error.message);
        process.exit(1);
    }
};

startServer();
