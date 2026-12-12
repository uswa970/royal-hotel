
import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
    {
        employeeName: {
            type: String,
            required: true,
            trim: true
        },

        employeeId: {
            type: String,
            required: true,
            trim: true
        },

        date: {
            type: Date,
            required: true
        },

        checkIn: {
            type: String,
            default: ''
        },

        checkOut: {
            type: String,
            default: ''
        },

        status: {
            type: String,
            enum: ['Present', 'Absent', 'Late', 'Half Day'],
            default: 'Present'
        },

        notes: {
            type: String,
            default: '',
            trim: true
        }
    },
    {
        timestamps: true
    }
);

// Same employee ki same date par duplicate attendance nahi hogi.
attendanceSchema.index(
    { employeeId: 1, date: 1 },
    { unique: true }
);

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
