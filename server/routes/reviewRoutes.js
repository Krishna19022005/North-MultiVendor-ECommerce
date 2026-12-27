
const express = require("express");
const router = express.Router();

const {
  addReview,
  getProductReviews,
  updateReview,
  deleteReview,
  updateReviewStatus,
  getProductRating,
  getAllReviews,
  getReviewDetails,
  adminDeleteReview,
  getReviewStats
} = require("../controllers/reviewController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");


// ======================================================
// PUBLIC ROUTES
// ======================================================

router.get("/product/:productId", getProductReviews);
router.get("/product/:productId/rating", getProductRating);


// ======================================================
// CUSTOMER ROUTES
// ======================================================

router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  addReview
);

router.patch(
  "/:reviewId",
  protect,
  authorizeRoles("customer"),
  updateReview
);

router.delete(
  "/:reviewId",
  protect,
  authorizeRoles("customer"),
  deleteReview
);


// ======================================================
// ADMIN ROUTES
// ======================================================

router.get(
  "/admin/stats",
  protect,
  authorizeRoles("superadmin"),
  getReviewStats
);

router.get(
  "/admin/all",
  protect,
  authorizeRoles("superadmin"),
  getAllReviews
);

router.get(
  "/admin/:reviewId",
  protect,
  authorizeRoles("superadmin"),
  getReviewDetails
);

router.patch(
  "/admin/:reviewId/status",
  protect,
  authorizeRoles("superadmin"),
  updateReviewStatus
);

router.delete(
  "/admin/:reviewId",
  protect,
  authorizeRoles("superadmin"),
  adminDeleteReview
);


module.exports = router;
