
import mongoose from 'mongoose';

const facilitySchema = new mongoose.Schema(
    {
        facilityId: {
            type: String,
            unique: true
        },

        facilityName: {
            type: String,
            required: true,
            trim: true
        },

        facilityType: {
            type: String,
            required: true,
            enum: [
                'Swimming Pool',
                'Fitness Gym',
                'Free Wi-Fi',
                'Parking',
                'Room Service',
                'Event Hall',
                'Spa',
                'Other'
            ]
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        openingTime: {
            type: String,
            default: ''
        },

        closingTime: {
            type: String,
            default: ''
        },

        capacity: {
            type: Number,
            default: 0,
            min: 0
        },

        charges: {
            type: Number,
            default: 0,
            min: 0
        },

        image: {
            type: String,
            default: ''
        },

        status: {
            type: String,
            enum: ['Available', 'Unavailable', 'Maintenance'],
            default: 'Available'
        }
    },
    {
        timestamps: true
    }
);

facilitySchema.pre('validate', function () {
    if (!this.facilityId) {
        this.facilityId =
            `FAC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }
});

const Facility = mongoose.model('Facility', facilitySchema);

export default Facility;
