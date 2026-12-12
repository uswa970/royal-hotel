
import mongoose from "mongoose";

const parkingSchema = new mongoose.Schema({
    parkingId: {
        type: String,
        unique: true,
        trim: true
    },

    customerName: {
        type: String,
        required: [true, "Guest name is required"],
        trim: true,
        maxlength: 100
    },

    phone: {
        type: String,
        required: [true, "Mobile number is required"],
        trim: true,
        maxlength: 30
    },

    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: ""
    },

    vehicleType: {
        type: String,
        enum: ["Car", "Bike", "SUV", "Van", "Other"],
        required: true
    },

    vehicleNumber: {
        type: String,
        required: [true, "Vehicle number is required"],
        trim: true,
        uppercase: true
    },

    parkingDate: {
        type: Date,
        required: true
    },

    arrivalTime: {
        type: String,
        required: true
    },

    departureTime: {
        type: String,
        default: ""
    },

    instructions: {
        type: String,
        trim: true,
        default: "",
        maxlength: 1000
    },

    status: {
        type: String,
        enum: ["Parked", "Exited", "Cancelled"],
        default: "Parked"
    },

    parkingFee: {
        type: Number,
        min: 0,
        default: 0
    }

}, {
    timestamps: true,
    collection: "parkings"
});

// Automatically generate PK-1, PK-2, PK-3...
parkingSchema.pre("validate", async function () {
    if (!this.isNew || this.parkingId) return;

    const counter = await mongoose.connection
        .collection("counters")
        .findOneAndUpdate(
            { _id: "parkingId" },
            { $inc: { sequence: 1 } },
            { upsert: true, returnDocument: "after" }
        );

    const sequence = counter?.sequence ?? counter?.value?.sequence;

    if (!sequence) {
        throw new Error("Unable to generate parking ID.");
    }

    this.parkingId = `PK-${sequence}`;
});

const Parking =
    mongoose.models.Parking ||
    mongoose.model("Parking", parkingSchema);

export default Parking;
