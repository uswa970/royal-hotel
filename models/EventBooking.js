
import mongoose from "mongoose";

const eventBookingSchema = new mongoose.Schema({
    bookingId: {
        type: String,
        unique: true,
        trim: true
    },

    eventName: {
        type: String,
        required: [true, "Event name is required"],
        trim: true,
        maxlength: 100
    },

    guestName: {
        type: String,
        required: [true, "Guest name is required"],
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
        required: [true, "Phone number is required"],
        trim: true,
        maxlength: 20
    },

    bookingDate: {
        type: Date,
        required: [true, "Event date is required"]
    },

    startTime: {
        type: String,
        required: true,
        trim: true
    },

    endTime: {
        type: String,
        required: true,
        trim: true
    },

    numberOfGuests: {
        type: Number,
        required: true,
        min: 1
    },

    totalAmount: {
        type: Number,
        required: [true, "Event amount is required"],
        min: [0, "Amount cannot be negative"]
    },

    specialRequest: {
        type: String,
        trim: true,
        default: "",
        maxlength: 1000
    },

    bookingStatus: {
        type: String,
        enum: ["Pending", "Confirmed", "Cancelled", "Completed"],
        default: "Pending"
    }

}, {
    timestamps: true,
    collection: "eventbookings"
});

eventBookingSchema.pre("validate", async function () {
    if (!this.isNew || this.bookingId) return;

    const counter = await mongoose.connection.collection("counters")
        .findOneAndUpdate(
            { _id: "eventBookingId" },
            { $inc: { sequence: 1 } },
            { upsert: true, returnDocument: "after" }
        );

    const sequence = counter?.sequence ?? counter?.value?.sequence;

    if (!sequence) {
        throw new Error("Unable to generate event booking number.");
    }

    this.bookingId = `EVB-${sequence}`;
});

const EventBooking =
    mongoose.models.EventBooking ||
    mongoose.model("EventBooking", eventBookingSchema);

export default EventBooking;
