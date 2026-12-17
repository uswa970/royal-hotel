
// import Offer from "../models/offer.js";

// const BASE_URL = "/user/offers";

// const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// // DISPLAY STATUS
// function getDisplayStatus(offer) {
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);

//     const start = new Date(offer.startDate);
//     start.setHours(0, 0, 0, 0);

//     const end = new Date(offer.endDate);
//     end.setHours(0, 0, 0, 0);

//     if (offer.status === "Inactive") return "Inactive";
//     if (start > today) return "Upcoming";
//     if (end < today) return "Expired";

//     return "Active";
// }

// // PREPARE DATA
// function prepareOfferData(body) {
//     return {
//         offerTitle: body.offerTitle?.trim(),
//         offerCode: body.offerCode?.trim() || "",
//         description: body.description?.trim(),
//         discountType: body.discountType,
//         discountValue: Number(body.discountValue),
//         originalPrice: Number(body.originalPrice),
//         offerPrice: Number(body.offerPrice),
//         startDate: body.startDate,
//         endDate: body.endDate,
//         imageUrl: body.imageUrl?.trim() || "",
//         status: body.status || "Active"
//     };
// }

// // VALIDATION
// function validateOfferData(data) {
//     if (
//         !data.offerTitle ||
//         !data.description ||
//         !data.discountType ||
//         !data.startDate ||
//         !data.endDate
//     ) {
//         return "Please fill in all required fields.";
//     }

//     if (
//         !Number.isFinite(data.discountValue) ||
//         !Number.isFinite(data.originalPrice) ||
//         !Number.isFinite(data.offerPrice) ||
//         data.discountValue < 0 ||
//         data.originalPrice < 0 ||
//         data.offerPrice < 0
//     ) {
//         return "Please enter valid price and discount values.";
//     }

//     if (!["Percentage", "Fixed"].includes(data.discountType)) {
//         return "Invalid discount type.";
//     }

//     if (!["Active", "Inactive"].includes(data.status)) {
//         return "Invalid offer status.";
//     }

//     if (data.discountType === "Percentage" && data.discountValue > 100) {
//         return "Percentage discount cannot exceed 100.";
//     }

//     if (data.offerPrice > data.originalPrice) {
//         return "Offer price cannot exceed original price.";
//     }

//     const start = new Date(data.startDate);
//     const end = new Date(data.endDate);

//     if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
//         return "Please enter valid dates.";
//     }

//     if (end < start) {
//         return "End date must be after start date.";
//     }

//     return null;
// }

// // GET ALL OFFERS
// export const getAllOffers = async (req, res) => {
//     try {
//         const offers = await Offer.find().sort({ createdAt: -1 });

//         const formattedOffers = offers.map((offer) => ({
//             ...offer.toObject(),
//             displayStatus: getDisplayStatus(offer)
//         }));

//         res.render("user/offers/index", {
//             title: "Offers | Royal Hotel",
//             offers: formattedOffers,
//             success: req.query.success || "",
//             error: req.query.error || ""
//         });
//     } catch (error) {
//         console.error("Get Offers Error:", error);
//         res.status(500).send("Unable to load offers.");
//     }
// };

// // ADD OFFER PAGE
// export const getAddOffer = (req, res) => {
//     res.render("user/offers/add", {
//         title: "Add Offer | Royal Hotel",
//         error: ""
//     });
// };

// // CREATE OFFER
// export const createOffer = async (req, res) => {
//     try {
//         const data = prepareOfferData(req.body);
//         const validationError = validateOfferData(data);

//         if (validationError) {
//             return res.status(400).render("user/offers/add", {
//                 title: "Add Offer | Royal Hotel",
//                 error: validationError
//             });
//         }

//         await Offer.create(data);

//         res.redirect(
//             `${BASE_URL}?success=${encodeURIComponent("Offer added successfully.")}`
//         );
//     } catch (error) {
//         console.error("Create Offer Error:", error);

//         res.status(400).render("user/offers/add", {
//             title: "Add Offer | Royal Hotel",
//             error: error.message
//         });
//     }
// };

// // OFFER DETAILS
// export const getOfferDetails = async (req, res) => {
//     try {
//         if (!isValidId(req.params.id)) {
//             return res.status(400).send("Invalid offer ID.");
//         }

//         const offer = await Offer.findById(req.params.id);

//         if (!offer) {
//             return res.status(404).send("Offer not found.");
//         }

//         res.render("user/offers/detail", {
//             title: "Offer Details | Royal Hotel",
//             offer,
//             displayStatus: getDisplayStatus(offer)
//         });
//     } catch (error) {
//         console.error("Offer Details Error:", error);
//         res.status(500).send("Unable to load offer details.");
//     }
// };

// // EDIT OFFER PAGE
// export const getEditOffer = async (req, res) => {
//     try {
//         if (!isValidId(req.params.id)) {
//             return res.status(400).send("Invalid offer ID.");
//         }

//         const offer = await Offer.findById(req.params.id);

//         if (!offer) {
//             return res.status(404).send("Offer not found.");
//         }

//         res.render("user/offers/edit", {
//             title: "Edit Offer | Royal Hotel",
//             offer,
//             error: ""
//         });
//     } catch (error) {
//         console.error("Edit Offer Error:", error);
//         res.status(500).send("Unable to open edit page.");
//     }
// };

// // UPDATE OFFER
// export const updateOffer = async (req, res) => {
//     try {
//         if (!isValidId(req.params.id)) {
//             return res.status(400).send("Invalid offer ID.");
//         }

//         const offer = await Offer.findById(req.params.id);

//         if (!offer) {
//             return res.status(404).send("Offer not found.");
//         }

//         const data = prepareOfferData(req.body);
//         const validationError = validateOfferData(data);

//         if (validationError) {
//             return res.status(400).render("user/offers/edit", {
//                 title: "Edit Offer | Royal Hotel",
//                 offer: { ...offer.toObject(), ...data },
//                 error: validationError
//             });
//         }

//         Object.assign(offer, data);
//         await offer.save();

//         res.redirect(
//             `${BASE_URL}?success=${encodeURIComponent("Offer updated successfully.")}`
//         );
//     } catch (error) {
//         console.error("Update Offer Error:", error);
//         res.status(500).send("Unable to update offer.");
//     }
// };
