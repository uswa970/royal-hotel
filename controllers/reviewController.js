
import Review from "../models/Review.js";

// USER: Show reviews page
export const getUserReviews = async (req, res) => {
    try {
        const reviews = await Review.find().sort({ createdAt: -1 });

        return res.render("user/reviews/index", {
            title: "Customer Reviews",
            reviews,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("User Reviews Error:", error);
        return res.status(500).send("Unable to load reviews.");
    }
};


// USER: Submit a new review
export const createReview = async (req, res) => {
    try {
        const {
            customerName,
            rating,
            reviewType,
            itemName,
            comment
        } = req.body;

        const stars = Number(rating);

        if (
            !customerName?.trim() ||
            !comment?.trim() ||
            !Number.isInteger(stars) ||
            stars < 1 ||
            stars > 5
        ) {
            return res.redirect(
                "/user/reviews?error=Please%20enter%20valid%20review%20details"
            );
        }

        await Review.create({
            customerName: customerName.trim(),
            rating: stars,
            reviewType,
            itemName: itemName?.trim() || "",
            comment: comment.trim()
        });

        return res.redirect(
            "/user/reviews?success=Review%20submitted%20successfully"
        );

    } catch (error) {
        console.error("Create Review Error:", error);

        return res.redirect(
            "/user/reviews?error=Unable%20to%20submit%20review"
        );
    }
};


// ADMIN: Show all customer reviews
export const getAdminReviews = async (req, res) => {
    try {
        const reviews = await Review.find().sort({ createdAt: -1 });

        const totalReviews = reviews.length;

        const averageRating = totalReviews
            ? (
                reviews.reduce((sum, review) => sum + review.rating, 0) /
                totalReviews
            ).toFixed(1)
            : "0.0";

        return res.render("admin/reviews/index", {
            title: "Customer Reviews",
            reviews,
            totalReviews,
            averageRating
        });

    } catch (error) {
        console.error("Admin Reviews Error:", error);
        return res.status(500).send("Unable to load admin reviews.");
    }
};


// ADMIN DASHBOARD: Get live review statistics
export const getReviewStats = async (req, res) => {
    try {
        const result = await Review.aggregate([
            {
                $group: {
                    _id: "$rating",
                    count: { $sum: 1 },
                    totalRating: { $sum: "$rating" }
                }
            }
        ]);

        let totalReviews = 0;
        let totalRating = 0;

        const ratings = {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0
        };

        result.forEach((item) => {
            const star = Number(item._id);

            if (star >= 1 && star <= 5) {
                ratings[star] = item.count;
                totalReviews += item.count;
                totalRating += item.totalRating;
            }
        });

        const averageRating = totalReviews > 0
            ? Number((totalRating / totalReviews).toFixed(1))
            : 0;

        return res.json({
            success: true,
            totalReviews,
            averageRating,
            ratings
        });

    } catch (error) {
        console.error("Dashboard Review Statistics Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load review statistics."
        });
    }
};


// ADMIN: Delete a review
export const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.redirect(
                "/admin/reviews?error=Invalid%20review%20ID"
            );
        }

        const deleted = await Review.findByIdAndDelete(id);

        if (!deleted) {
            return res.redirect(
                "/admin/reviews?error=Review%20not%20found"
            );
        }

        return res.redirect(
            "/admin/reviews?success=Review%20deleted%20successfully"
        );

    } catch (error) {
        console.error("Delete Review Error:", error);

        return res.redirect(
            "/admin/reviews?error=Unable%20to%20delete%20review"
        );
    }
};
