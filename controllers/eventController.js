
import mongoose from "mongoose";
import EventBooking from "../models/EventBooking.js";

const getValue = (object, keys, fallback = "N/A") => {
    for (const key of keys) {
        const value = object?.[key];

        if (value !== undefined && value !== null && value !== "") {
            return value;
        }
    }

    return fallback;
};

const normalizeEvent = (event) => {
    const data = event.toObject ? event.toObject() : event;

    const totalAmount = Number(
        getValue(data, ["totalAmount", "amount", "totalPrice"], 0)
    ) || 0;

    const paidAmount = Number(
        getValue(data, ["paidAmount", "amountPaid", "paid", "advancePayment"], 0)
    ) || 0;

    const eventDate = getValue(
        data,
        ["eventDate", "date", "bookingDate"],
        null
    );

    return {
        ...data,
        eventName: getValue(data, ["eventName", "name", "title"], "Event"),
        eventType: getValue(data, ["eventType", "type", "category"], "Other"),
        customerName: getValue(
            data,
            ["customerName", "fullName", "name", "userName"],
            "N/A"
        ),
        email: getValue(data, ["email", "customerEmail"], "N/A"),
        phone: getValue(data, ["phone", "phoneNumber", "customerPhone"], "N/A"),
        eventDate,
        eventTime: getValue(data, ["eventTime", "time"], "N/A"),
        guests: getValue(data, ["guests", "numberOfGuests", "guestCount"], 0),
        venue: getValue(data, ["venue", "location", "hallName"], "N/A"),
        description: getValue(data, ["description", "specialRequests"], "No description provided"),
        totalAmount,
        paidAmount,
        remainingAmount: Math.max(totalAmount - paidAmount, 0),
        paymentStatus: getValue(data, ["paymentStatus"], "Pending"),
        bookingStatus: getValue(data, ["bookingStatus", "status"], "Pending")
    };
};

// GET: All upcoming events
export const getAllEvents = async (req, res) => {
    try {
        const search = typeof req.query.search === "string"
            ? req.query.search.trim()
            : "";

        const allEvents = await EventBooking.find()
            .sort({ createdAt: -1 })
            .lean();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let events = allEvents
            .map(normalizeEvent)
            .filter(event => {
                if (!event.eventDate) return false;

                const date = new Date(event.eventDate);

                return !Number.isNaN(date.getTime()) && date >= today;
            });

        if (search) {
            const searchText = search.toLowerCase();

            events = events.filter(event =>
                [
                    event.eventName,
                    event.eventType,
                    event.customerName,
                    event.email,
                    event.phone,
                    event.bookingStatus
                ].some(value =>
                    String(value).toLowerCase().includes(searchText)
                )
            );
        }

        const totalEvents = events.length;

        const totalPaid = events.reduce(
            (sum, event) => sum + event.paidAmount,
            0
        );

        const totalPending = events.reduce(
            (sum, event) => sum + event.remainingAmount,
            0
        );

        res.render("admin/events/index", {
            title: "Events | Royal Hotel",
            events,
            totalEvents,
            totalPaid,
            totalPending,
            search
        });

    } catch (error) {
        console.error("Get Events Error:", error);
        res.status(500).send("Unable to load events: " + error.message);
    }
};

// GET: Single event details
export const getEventDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send("Invalid Event ID");
        }

        const event = await EventBooking.findById(id).lean();

        if (!event) {
            return res.status(404).send("Event not found");
        }

        res.render("admin/events/detail", {
            title: "Event Details | Royal Hotel",
            event: normalizeEvent(event)
        });

    } catch (error) {
        console.error("Event Details Error:", error);
        res.status(500).send("Unable to load event details: " + error.message);
    }
};
