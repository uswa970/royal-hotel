import Booking from "../models/Booking.js";
import Customer from "../models/Customer.js";

// ======================================
// ADMIN: SHOW ALL BOOKINGS
// ======================================
export const getBookings = async (req, res) => {
    try {
        const search = req.query.search || "";

        const searchQuery = search
            ? {
                $or: [
                    { bookingId: { $regex: search, $options: "i" } },
                    { guestName: { $regex: search, $options: "i" } },
                    { guestEmail: { $regex: search, $options: "i" } },
                    { guestPhone: { $regex: search, $options: "i" } },
                    { roomNumber: { $regex: search, $options: "i" } },
                    { roomType: { $regex: search, $options: "i" } },
                    { bookingStatus: { $regex: search, $options: "i" } },
                    { paymentStatus: { $regex: search, $options: "i" } }
                ]
            }
            : {};

        const bookings = await Booking.find(searchQuery)
            .sort({ createdAt: -1 });

        const totalBookings = await Booking.countDocuments();
        const pendingBookings = await Booking.countDocuments({
            bookingStatus: "Pending"
        });
        const confirmedBookings = await Booking.countDocuments({
            bookingStatus: "Confirmed"
        });
        const cancelledBookings = await Booking.countDocuments({
            bookingStatus: "Cancelled"
        });

        res.render("admin/bookings/index", {
            title: "Bookings | Royal Hotel",
            bookings,
            search,
            totalBookings,
            pendingBookings,
            confirmedBookings,
            cancelledBookings
        });

    } catch (error) {
        console.error("Get Bookings Error:", error);
        res.status(500).send("Bookings load nahi ho sakin.");
    }
};


// ======================================
// ADMIN: VIEW BOOKING DETAILS
// ======================================
export const getBookingDetails = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).send("Booking nahi mili.");
        }

        res.render("admin/bookings/details", {
            title: "Booking Details | Royal Hotel",
            booking
        });

    } catch (error) {
        console.error("Booking Details Error:", error);
        res.status(500).send("Booking details load nahi ho sakin.");
    }
};


// ======================================
// ADMIN: DELETE BOOKING
// ======================================
export const deleteBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).send("Booking nahi mili.");
        }

        await Booking.findByIdAndDelete(req.params.id);

        res.redirect("/admin/bookings");

    } catch (error) {
        console.error("Delete Booking Error:", error);
        res.status(500).send("Booking delete nahi ho saki.");
    }
};


// ======================================
// USER: SAVE BOOKING
// ======================================
export const addUserBooking = async (req, res) => {
    try {
        const {
            guestName,
            guestEmail,
            guestPhone,
            roomNumber,
            roomType,
            checkIn,
            checkOut,
            adults,
            children,
            totalAmount,
            specialRequest
        } = req.body;

        // Required fields
        if (
            !guestName ||
            !guestPhone ||
            !roomNumber ||
            !roomType ||
            !checkIn ||
            !checkOut ||
            totalAmount === undefined ||
            totalAmount === ""
        ) {
            return res.status(400).send("Please tamam required fields fill karein.");
        }

        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);
        const amount = Number(totalAmount);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            endDate <= startDate
        ) {
            return res.status(400).send("Check-out date, check-in date ke baad honi chahiye.");
        }

        if (!Number.isFinite(amount) || amount < 0) {
            return res.status(400).send("Total amount valid enter karein.");
        }

        const phone = guestPhone.trim();
        const email = guestEmail?.trim().toLowerCase() || "";

        const bookingData = {
            bookingId: "RH-" + Date.now().toString().slice(-8),
            guestName: guestName.trim(),
            guestEmail: email,
            guestPhone: phone,
            roomNumber: roomNumber.trim(),
            roomType,
            checkIn: startDate,
            checkOut: endDate,
            adults: Math.max(1, Number(adults) || 1),
            children: Math.max(0, Number(children) || 0),
            totalAmount: amount,
            paymentStatus: "Unpaid",
            bookingStatus: "Pending",
            specialRequest: specialRequest?.trim() || ""
        };

        // Save booking
        const booking = await Booking.create(bookingData);

        // Update existing customer or create a new customer
        let customer = await Customer.findOne({ phone });

        if (!customer && email) {
            customer = await Customer.findOne({ email });
        }

        if (customer) {
            customer.fullName = bookingData.guestName;
            customer.phone = phone;

            if (email) {
                customer.email = email;
            }

            await customer.save();

        } else {
            await Customer.create({
                customerId: "CUS-" + Date.now().toString().slice(-8),
                fullName: bookingData.guestName,
                email,
                phone,
                customerType: "New",
                status: "Active"
            });
        }

        // User ko apne existing confirmation page par bhejein
        return res.redirect("/user");

    } catch (error) {
        console.error("User Booking Error:", error);

        res.status(400).send(
            error.code === 11000
                ? "Booking ID duplicate hai. Dobara try karein."
                : error.message
        );
    }
};