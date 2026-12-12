
import mongoose from "mongoose";
import Room from "../models/Room.js";
import Booking from "../models/Booking.js";

// DATE VALIDATION
const isValidDateRange = (checkIn, checkOut) => {
    return (
        checkIn instanceof Date &&
        checkOut instanceof Date &&
        !Number.isNaN(checkIn.getTime()) &&
        !Number.isNaN(checkOut.getTime()) &&
        checkOut > checkIn
    );
};

// PARSE DATE INPUT
const parseDate = (value) => {
    if (!value) return null;

    const date = new Date(`${value}T00:00:00`);

    return Number.isNaN(date.getTime()) ? null : date;
};

// FORMAT DATE FOR INPUT
const formatDate = (date) => {
    if (!date) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// NUMBER OF NIGHTS
const getNights = (checkIn, checkOut) => {
    return Math.round(
        (checkOut - checkIn) / (1000 * 60 * 60 * 24)
    );
};

// CHECK ROOM AVAILABILITY FOR SELECTED DATES
const isRoomAvailable = async (
    roomNumber,
    checkIn,
    checkOut,
    excludeBookingId = null
) => {
    const query = {
        roomNumber: String(roomNumber).trim(),
        bookingStatus: {
            $nin: ["Cancelled", "Checked Out"]
        },
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn }
    };

    if (excludeBookingId) {
        query._id = { $ne: excludeBookingId };
    }

    const existingBooking = await Booking.findOne(query).select("_id");

    return !existingBooking;
};

// GET AVAILABLE ROOMS
const getAvailableRooms = async (checkIn, checkOut) => {
    const allRooms = await Room.find({
        status: "Available"
    }).sort({ pricePerNight: 1 });

    // If dates are not selected, check availability for today.
    if (!checkIn || !checkOut) {
        checkIn = new Date();
        checkIn.setHours(0, 0, 0, 0);

        checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + 1);
    }

    const results = await Promise.all(
        allRooms.map(async (room) => ({
            room,
            available: await isRoomAvailable(
                room.roomNumber,
                checkIn,
                checkOut
            )
        }))
    );

    const availableRooms = results
        .filter((item) => item.available)
        .map((item) => item.room);

    return {
        rooms: availableRooms,
        totalRooms: allRooms.length,
        availableCount: availableRooms.length
    };
};

// RENDER ROOMS INDEX
const renderRoomsIndex = async (
    req,
    res,
    message = null,
    statusCode = 200
) => {
    try {
        const checkInValue =
            req.body?.checkIn || req.query?.checkIn || "";

        const checkOutValue =
            req.body?.checkOut || req.query?.checkOut || "";

        let start = null;
        let end = null;

        if (checkInValue && checkOutValue) {
            start = parseDate(checkInValue);
            end = parseDate(checkOutValue);

            if (!isValidDateRange(start, end)) {
                start = null;
                end = null;
            }
        }

        const result = await getAvailableRooms(start, end);

        return res.status(statusCode).render("user/rooms/index", {
            title: "Royal Hotel | Rooms",
            rooms: result.rooms,
            totalRooms: result.totalRooms,
            availableCount: result.availableCount,
            checkIn: checkInValue,
            checkOut: checkOutValue,
            error: message,
            success: req.query?.success || null,
            bookingId: req.query?.bookingId || null
        });

    } catch (error) {
        console.error("Render Rooms Error:", error);
        return res.status(500).send("Unable to load rooms.");
    }
};

// ROOMS INDEX
export const getUserRooms = async (req, res) => {
    try {
        const { checkIn, checkOut } = req.query;

        if ((checkIn && !checkOut) || (!checkIn && checkOut)) {
            return renderRoomsIndex(
                req,
                res,
                "Please select both check-in and check-out dates.",
                400
            );
        }

        let start = null;
        let end = null;

        if (checkIn && checkOut) {
            start = parseDate(checkIn);
            end = parseDate(checkOut);

            if (!isValidDateRange(start, end)) {
                return renderRoomsIndex(
                    req,
                    res,
                    "Please select valid check-in and check-out dates.",
                    400
                );
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (start < today) {
                return renderRoomsIndex(
                    req,
                    res,
                    "Check-in date cannot be in the past.",
                    400
                );
            }
        }

        const result = await getAvailableRooms(start, end);

        return res.render("user/rooms/index", {
            title: "Royal Hotel | Rooms",
            rooms: result.rooms,
            totalRooms: result.totalRooms,
            availableCount: result.availableCount,
            checkIn: checkIn || "",
            checkOut: checkOut || "",
            error: null,
            success: req.query.success || null,
            bookingId: req.query.bookingId || null
        });

    } catch (error) {
        console.error("User Rooms Error:", error);
        return res.status(500).send("Unable to load rooms.");
    }
};

// ROOM DETAILS
export const getUserRoomDetails = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).send("Room not found.");
        }

        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).send("Room not found.");
        }

        return res.render("user/rooms/detail", {
            title: "Royal Hotel | Room Details",
            room
        });

    } catch (error) {
        console.error("Room Details Error:", error);
        return res.status(500).send("Unable to load room details.");
    }
};

// OPEN BOOKING FORM
export const getRoomBooking = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).send("Room not found.");
        }

        const room = await Room.findById(req.params.id);

        if (!room || room.status !== "Available") {
            return res.status(404).send("This room is not available.");
        }

        return res.render("user/rooms/booking", {
            title: "Royal Hotel | Book Room",
            room,
            error: null,
            success: null,
            bookingId: null,
            formData: {}
        });

    } catch (error) {
        console.error("Booking Form Error:", error);
        return res.status(500).send("Unable to open booking form.");
    }
};

// CREATE BOOKING
export const createRoomBooking = async (req, res) => {
    let room = null;

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).send("Room not found.");
        }

        room = await Room.findById(id);

        if (!room || room.status !== "Available") {
            return res.status(404).send("This room is not available.");
        }

        const {
            guestName,
            guestEmail,
            guestPhone,
            checkIn,
            checkOut,
            adults,
            children,
            specialRequest
        } = req.body;

        const start = parseDate(checkIn);
        const end = parseDate(checkOut);

        const adultCount = Number(adults);
        const childCount = Number(children || 0);
        const formData = req.body;

        const renderError = (message, status = 400) => {
            return res.status(status).render("user/rooms/booking", {
                title: "Royal Hotel | Book Room",
                room,
                error: message,
                success: null,
                bookingId: null,
                formData
            });
        };

        if (
            !guestName?.trim() ||
            !guestPhone?.trim() ||
            !checkIn ||
            !checkOut
        ) {
            return renderError("Please fill in all required fields.");
        }

        if (!isValidDateRange(start, end)) {
            return renderError(
                "Please select valid check-in and check-out dates."
            );
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (start < today) {
            return renderError("Check-in date cannot be in the past.");
        }

        if (
            !Number.isInteger(adultCount) ||
            !Number.isInteger(childCount) ||
            adultCount < 1 ||
            childCount < 0 ||
            adultCount + childCount > room.capacity
        ) {
            return renderError(
                `This room can accommodate a maximum of ${room.capacity} guests.`
            );
        }

        if (
            guestEmail?.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())
        ) {
            return renderError("Please enter a valid email address.");
        }

        // CHECK OVERLAPPING BOOKINGS
        const available = await isRoomAvailable(
            room.roomNumber,
            start,
            end
        );

        if (!available) {
            return renderError(
                "Sorry! This room is already booked for the selected dates. Please choose another room or dates."
            );
        }

        const nights = getNights(start, end);

        if (nights < 1) {
            return renderError("Booking must be for at least one night.");
        }

        const totalAmount = nights * Number(room.pricePerNight);

        const booking = await Booking.create({
            guestName: guestName.trim(),
            guestEmail: guestEmail?.trim().toLowerCase() || "",
            guestPhone: guestPhone.trim(),
            roomNumber: room.roomNumber,
            roomType: room.roomType,
            checkIn: start,
            checkOut: end,
            adults: adultCount,
            children: childCount,
            totalAmount,
            bookingStatus: "Pending",
            paymentStatus: "Unpaid",
            specialRequest: specialRequest?.trim() || ""
        });

        // RETURN TO ROOMS PAGE WITH UPDATED AVAILABILITY
        const successMessage = encodeURIComponent(
            "Room is booked successfully!"
        );

        const bookingReference = encodeURIComponent(
            booking.bookingId || ""
        );

        return res.redirect(
            `/user/rooms?checkIn=${formatDate(start)}&checkOut=${formatDate(end)}&success=${successMessage}&bookingId=${bookingReference}`
        );

    } catch (error) {
        console.error("Create Booking Error:", error);

        if (room) {
            return res.status(500).render("user/rooms/booking", {
                title: "Royal Hotel | Book Room",
                room,
                error: "Booking could not be completed. Please try again.",
                success: null,
                bookingId: null,
                formData: req.body
            });
        }

        return res.status(500).send("Booking could not be completed.");
    }
};

// FIND BOOKING USING BOOKING ID AND PHONE
export const findBookingForEdit = async (req, res) => {
    try {
        const bookingId = req.body.bookingId?.trim();
        const guestPhone = req.body.guestPhone?.trim();

        if (!bookingId || !guestPhone) {
            return renderRoomsIndex(
                req,
                res,
                "Please enter your Booking ID and registered phone number."
            );
        }

        const booking = await Booking.findOne({ bookingId });

        if (!booking) {
            return renderRoomsIndex(
                req,
                res,
                "Booking not found. Please check your Booking ID.",
                404
            );
        }

        if (String(booking.guestPhone).trim() !== guestPhone) {
            return renderRoomsIndex(
                req,
                res,
                "Incorrect phone number. Please enter the registered phone number.",
                403
            );
        }

        if (
            ["Cancelled", "Checked In", "Checked Out"].includes(
                booking.bookingStatus
            )
        ) {
            return renderRoomsIndex(
                req,
                res,
                `This booking cannot be edited because its status is ${booking.bookingStatus}.`
            );
        }

        const room = await Room.findOne({
            roomNumber: booking.roomNumber
        });

        if (!room) {
            return res.status(404).send("Booked room not found.");
        }

        return res.render("user/rooms/edit-booking", {
            title: "Royal Hotel | Edit Booking",
            booking,
            room,
            error: null,
            success: null
        });

    } catch (error) {
        console.error("Find Booking Error:", error);
        return res.status(500).send(
            "Unable to find your booking. Please try again."
        );
    }
};

// UPDATE BOOKING
export const updateRoomBooking = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            bookingId: req.params.bookingId
        });

        if (!booking) {
            return res.status(404).send("Booking not found.");
        }

        if (
            ["Cancelled", "Checked In", "Checked Out"].includes(
                booking.bookingStatus
            )
        ) {
            return res.status(400).send(
                "This booking cannot be edited online."
            );
        }

        const {
            guestName,
            guestEmail,
            guestPhone,
            checkIn,
            checkOut,
            adults,
            children,
            specialRequest
        } = req.body;

        const room = await Room.findOne({
            roomNumber: booking.roomNumber
        });

        if (!room) {
            return res.status(404).send("Booked room not found.");
        }

        const start = parseDate(checkIn);
        const end = parseDate(checkOut);

        const adultCount = Number(adults);
        const childCount = Number(children || 0);

        const renderError = (message) => {
            return res.status(400).render("user/rooms/edit-booking", {
                title: "Royal Hotel | Edit Booking",
                booking: {
                    ...booking.toObject(),
                    ...req.body
                },
                room,
                error: message,
                success: null
            });
        };

        if (
            !guestName?.trim() ||
            !guestPhone?.trim() ||
            !checkIn ||
            !checkOut
        ) {
            return renderError("Please fill in all required fields.");
        }

        if (guestPhone.trim() !== String(booking.guestPhone).trim()) {
            return renderError(
                "The phone number does not match this booking."
            );
        }

        if (!isValidDateRange(start, end)) {
            return renderError("Please select valid booking dates.");
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (start < today) {
            return renderError("Check-in date cannot be in the past.");
        }

        if (
            !Number.isInteger(adultCount) ||
            !Number.isInteger(childCount) ||
            adultCount < 1 ||
            childCount < 0 ||
            adultCount + childCount > room.capacity
        ) {
            return renderError(
                `This room can accommodate a maximum of ${room.capacity} guests.`
            );
        }

        if (
            guestEmail?.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())
        ) {
            return renderError("Please enter a valid email address.");
        }

        const available = await isRoomAvailable(
            room.roomNumber,
            start,
            end,
            booking._id
        );

        if (!available) {
            return renderError(
                "This room is already booked for the selected dates."
            );
        }

        const nights = getNights(start, end);

        if (nights < 1) {
            return renderError("Booking must be for at least one night.");
        }

        booking.guestName = guestName.trim();
        booking.guestEmail = guestEmail?.trim().toLowerCase() || "";
        booking.guestPhone = guestPhone.trim();
        booking.checkIn = start;
        booking.checkOut = end;
        booking.adults = adultCount;
        booking.children = childCount;
        booking.specialRequest = specialRequest?.trim() || "";
        booking.totalAmount = nights * Number(room.pricePerNight);

        await booking.save();

        return res.render("user/rooms/edit-booking", {
            title: "Royal Hotel | Booking Updated",
            booking,
            room,
            error: null,
            success: "Your booking has been updated successfully."
        });

    } catch (error) {
        console.error("Update Booking Error:", error);
        return res.status(500).send("Unable to update booking.");
    }
};
