
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    reviewType: {
        type: String,
        enum: ["Hotel", "Food", "Service", "Overall Experience"],
        default: "Overall Experience"
    },

    itemName: {
        type: String,
        trim: true,
        default: ""
    },

    comment: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    }

}, { timestamps: true });

const Review = mongoose.models.Review ||
    mongoose.model("Review", reviewSchema);

export default Review;
