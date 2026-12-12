
import mongoose from 'mongoose';

const adminProfileSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        phone: {
            type: String,
            trim: true,
            default: ''
        },

        designation: {
            type: String,
            trim: true,
            default: ''
        },

        department: {
            type: String,
            trim: true,
            default: ''
        },

        address: {
            type: String,
            trim: true,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

const AdminProfile = mongoose.model(
    'AdminProfile',
    adminProfileSchema
);

export default AdminProfile;
