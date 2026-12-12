
import mongoose from 'mongoose';

const facilityBookingSchema = new mongoose.Schema(
    {
        bookingId: {
            type: String,
            unique: true
        },

        facility: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Facility',
            required: true
        },

        customerName: {
            type: String,
            required: true,
            trim: true
        },

        customerPhone: {
            type: String,
            required: true,
            trim: true
        },

        bookingDate: {
            type: Date,
            required: true
        },

        bookingTime: {
            type: String,
            required: true
        },

        numberOfGuests: {
            type: Number,
            required: true,
            min: 1
        },

        totalAmount: {
            type: Number,
            default: 0,
            min: 0
        },

        status: {
            type: String,
            enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
            default: 'Pending'
        }
    },
    {
        timestamps: true
    }
);

facilityBookingSchema.pre('validate', function () {
    if (!this.bookingId) {
        this.bookingId =
            `FB-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }
});

const FacilityBooking = mongoose.model(
    'FacilityBooking',
    facilityBookingSchema
);

export default FacilityBooking;
