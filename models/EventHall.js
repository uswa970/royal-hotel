
import mongoose from "mongoose";

const eventHallSchema = new mongoose.Schema({
    eventId: {
        type: String,
        unique: true,
        trim: true
    },

    eventName: {
        type: String,
        required: [true, "Event name is required"],
        trim: true,
        maxlength: 150
    },

    eventType: {
        type: String,
        required: [true, "Event type is required"],
        trim: true,
        maxlength: 100
    },

    description: {
        type: String,
        trim: true,
        default: ""
    },

    hallName: {
        type: String,
        trim: true,
        default: ""
    },

    eventDate: {
        type: Date,
        required: [true, "Event date is required"]
    },

    startTime: {
        type: String,
        trim: true,
        default: ""
    },

    endTime: {
        type: String,
        trim: true,
        default: ""
    },

    guests: {
        type: Number,
        default: 0,
        min: 0
    },

    totalAmount: {
        type: Number,
        default: 0,
        min: 0
    },

    imageUrl: {
        type: String,
        trim: true,
        default: ""
    },

    status: {
        type: String,
        enum: ["Upcoming", "Ongoing", "Completed", "Cancelled"],
        default: "Upcoming"
    }

}, {
    timestamps: true,
    collection: "eventhalls"
});

eventHallSchema.pre("validate", async function () {
    if (!this.isNew || this.eventId) return;

    const counter = await mongoose.connection
        .collection("eventHallCounters")
        .findOneAndUpdate(
            { _id: "eventId" },
            { $inc: { sequence: 1 } },
            { upsert: true, returnDocument: "after" }
        );

    this.eventId = `EVT-${counter.sequence}`;
});

const EventHall =
    mongoose.models.EventHall ||
    mongoose.model("EventHall", eventHallSchema);

export default EventHall;
