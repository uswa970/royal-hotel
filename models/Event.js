import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
    eventId: {
        type: String,
        trim: true,
        unique: true
    },

    eventName: {
        type: String,
        required: true,
        trim: true
    },

    eventType: {
        type: String,
        trim: true,
        default: "Special Event"
    },

    hallName: {
        type: String,
        trim: true,
        default: ""
    },

    eventDate: {
        type: Date,
        required: true
    },

    startTime: {
        type: String,
        default: ""
    },

    endTime: {
        type: String,
        default: ""
    },

    guests: {
        type: Number,
        default: 100,
        min: 1
    },

    description: {
        type: String,
        trim: true,
        default: ""
    },

    imageUrl: {
        type: String,
        trim: true,
        default: ""
    },

    pricePerGuest: {
        type: Number,
        default: 0,
        min: 0
    },

    totalAmount: {
        type: Number,
        default: 0,
        min: 0
    },

    status: {
        type: String,
        enum: ["Upcoming", "Active", "Completed", "Cancelled"],
        default: "Upcoming"
    }

}, {
    timestamps: true,
    collection: "events"
});

const Event =
    mongoose.models.Event ||
    mongoose.model("Event", eventSchema);

export default Event;