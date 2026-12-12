
import mongoose from "mongoose";

// Booking number counter
const counterSchema = new mongoose.Schema({
    _id: {
        type: String,
        required: true
    },
    sequence: {
        type: Number,
        default: 0
    }
}, {
    collection: "counters"
});

const BookingCounter =
    mongoose.models.BookingCounter ||
    mongoose.model("BookingCounter", counterSchema);


// Booking schema
const bookingSchema = new mongoose.Schema({

    bookingId: {
        type: String,
        unique: true,
        trim: true
    },

    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room"
    },

    guestName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    guestEmail: {
        type: String,
        lowercase: true,
        trim: true,
        default: ""
    },

    guestPhone: {
        type: String,
        required: true,
        trim: true,
        maxlength: 20
    },

    roomNumber: {
        type: String,
        required: true,
        trim: true
    },

    roomType: {
        type: String,
        enum: [
            "Standard",
            "Deluxe",
            "Executive",
            "Suite",
            "Presidential"
        ],
        required: true
    },

    checkIn: {
        type: Date,
        required: true
    },

    checkOut: {
        type: Date,
        required: true
    },

    adults: {
        type: Number,
        default: 1,
        min: 1
    },

    children: {
        type: Number,
        default: 0,
        min: 0
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    paymentStatus: {
        type: String,
        enum: ["Paid", "Unpaid", "Partial", "Refunded"],
        default: "Unpaid"
    },

    bookingStatus: {
        type: String,
        enum: [
            "Pending",
            "Confirmed",
            "Checked In",
            "Checked Out",
            "Cancelled"
        ],
        default: "Pending"
    },

    specialRequest: {
        type: String,
        trim: true,
        default: "",
        maxlength: 1000
    }

}, {
    timestamps: true,
    collection: "bookings"
});


// Generate short booking number: RH-1, RH-2, RH-3...
bookingSchema.pre("validate", async function () {

    if (this.isNew && !this.bookingId) {

        const counter = await BookingCounter.findOneAndUpdate(
            { _id: "bookingId" },
            { $inc: { sequence: 1 } },
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        this.bookingId = `RH-${counter.sequence}`;
    }

    if (this.checkIn && this.checkOut &&
        this.checkOut <= this.checkIn) {

        this.invalidate(
            "checkOut",
            "Check-out date must be after check-in date."
        );
    }
});

const Booking =
    mongoose.models.Booking ||
    mongoose.model("Booking", bookingSchema);

export default Booking;
