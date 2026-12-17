
// import mongoose from "mongoose";

// const offerSchema = new mongoose.Schema(
//     {
//         offerTitle: {
//             type: String,
//             required: true,
//             trim: true,
//             maxlength: 120
//         },
//         offerCode: {
//             type: String,
//             trim: true,
//             uppercase: true,
//             default: ""
//         },
//         description: {
//             type: String,
//             required: true,
//             trim: true
//         },
//         discountType: {
//             type: String,
//             enum: ["Percentage", "Fixed"],
//             required: true,
//             default: "Percentage"
//         },
//         discountValue: {
//             type: Number,
//             required: true,
//             min: 0
//         },
//         originalPrice: {
//             type: Number,
//             required: true,
//             min: 0
//         },
//         offerPrice: {
//             type: Number,
//             required: true,
//             min: 0
//         },
//         startDate: {
//             type: Date,
//             required: true
//         },
//         endDate: {
//             type: Date,
//             required: true
//         },
//         imageUrl: {
//             type: String,
//             trim: true,
//             default: ""
//         },
//         status: {
//             type: String,
//             enum: ["Active", "Inactive"],
//             default: "Active"
//         }
//     },
//     {
//         timestamps: true,
//         collection: "offers"
//     }
// );

// offerSchema.pre("validate", function () {
//     if (this.startDate && this.endDate && this.endDate < this.startDate) {
//         this.invalidate("endDate", "End date must be after start date.");
//     }

//     if (this.discountType === "Percentage" && this.discountValue > 100) {
//         this.invalidate("discountValue", "Percentage cannot exceed 100.");
//     }

//     if (this.offerPrice > this.originalPrice) {
//         this.invalidate("offerPrice", "Offer price cannot exceed original price.");
//     }
// });

// const Offer =
//     mongoose.models.Offer ||
//     mongoose.model("Offer", offerSchema);

// export default Offer;
