
import mongoose from "mongoose";

const laundrySchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        roomNumber: {
            type: String,
            required: true,
            trim: true,
            maxlength: 30
        },

        clothesDetails: {
            type: String,
            required: true,
            trim: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
            default: 1
        },

        totalBill: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },

        paidAmount: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const Laundry = mongoose.model("Laundry", laundrySchema);

export default Laundry;
