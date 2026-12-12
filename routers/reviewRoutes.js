
import express from "express";

import {
    getUserReviews,
    createReview,
    getAdminReviews,
    deleteReview,
    getReviewStats
} from "../controllers/reviewController.js";

const router = express.Router();

// USER REVIEWS
router.get("/user/reviews", getUserReviews);
router.post("/user/reviews", createReview);

// ADMIN REVIEWS
router.get("/admin/reviews", getAdminReviews);
router.get("/admin/reviews/stats", getReviewStats);
router.post("/admin/reviews/:id/delete", deleteReview);

export default router;
