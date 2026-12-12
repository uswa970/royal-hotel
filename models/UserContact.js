import mongoose from "mongoose";

const userContactSchema = new mongoose.Schema(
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
        subject: {
            type: String,
            required: true,
            trim: true
        },
        message: {
            type: String,
            required: true,
            trim: true
        },
        status: {
            type: String,
            enum: ["New", "Read", "Replied"],
            default: "New"
        }
    },
    { timestamps: true }
);

const UserContact = mongoose.model("UserContact", userContactSchema);

export default UserContact;