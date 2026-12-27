
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getPagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const requestedLimit = Number.parseInt(query.limit, 10) || DEFAULT_LIMIT;
  const limit = Math.min(Math.max(1, requestedLimit), MAX_LIMIT);

  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


// ======================================================
// CUSTOMER REVIEW ROUTES
// ======================================================

// 1. Add Product Review
const addReview = async (req, res) => {
  try {
    const { productId, rating, title, comment } = req.body;

    if (!productId || rating === undefined || !comment?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Product, rating and comment are required"
      });
    }

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5"
      });
    }

    const product = await Product.findOne({
      _id: productId,
      status: "active"
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    const existingReview = await Review.findOne({
      user: req.user._id,
      product: productId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product"
      });
    }

    const order = await Order.findOne({
      user: req.user._id,
      "sellerOrders.items.product": productId,
      orderStatus: "delivered"
    });

    // Review schema requires an order reference.
    if (!order) {
      return res.status(400).json({
        success: false,
        message: "You must have a delivered order containing this product to review it"
      });
    }

    const review = await Review.create({
      user: req.user._id,
      product: productId,
      order: order._id,
      rating: Number(rating),
      title: title?.trim() || "",
      comment: comment.trim(),
      isVerifiedPurchase: true,
      status: "pending"
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully. Awaiting approval.",
      review
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product"
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Get Product Reviews
const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const reviews = await Review.find({
      product: productId,
      status: "approved"
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalReviews: reviews.length,
      reviews
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Update Customer Review
const updateReview = async (req, res) => {
  try {
    const { rating, title, comment } = req.body;

    const review = await Review.findOne({
      _id: req.params.reviewId,
      user: req.user._id
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found"
      });
    }

    if (rating !== undefined) {
      if (
        !Number.isInteger(Number(rating)) ||
        Number(rating) < 1 ||
        Number(rating) > 5
      ) {
        return res.status(400).json({
          success: false,
          message: "Rating must be between 1 and 5"
        });
      }

      review.rating = Number(rating);
    }

    if (title !== undefined) {
      review.title = title.trim();
    }

    if (comment !== undefined) {
      if (!comment.trim()) {
        return res.status(400).json({
          success: false,
          message: "Comment cannot be empty"
        });
      }

      review.comment = comment.trim();
    }

    // Edited reviews must be moderated again.
    review.status = "pending";

    await review.save();

    return res.status(200).json({
      success: true,
      message: "Review updated successfully. Awaiting approval.",
      review
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 4. Delete Customer Review
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({
      _id: req.params.reviewId,
      user: req.user._id
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ======================================================
// ADMIN REVIEW ROUTES
// ======================================================

// 5. Admin - Get All Reviews
const getAllReviews = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};

    const allowedStatuses = ["pending", "approved", "rejected"];

    if (req.query.status && req.query.status !== "all") {
      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid review status"
        });
      }

      filter.status = req.query.status;
    }

    if (req.query.rating && req.query.rating !== "all") {
      const rating = Number(req.query.rating);

      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: "Rating must be between 1 and 5"
        });
      }

      filter.rating = rating;
    }

    if (req.query.verified === "true") {
      filter.isVerifiedPurchase = true;
    } else if (req.query.verified === "false") {
      filter.isVerifiedPurchase = false;
    }

    if (req.query.productId) {
      if (!isValidObjectId(req.query.productId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID"
        });
      }

      filter.product = req.query.productId;
    }

    if (req.query.userId) {
      if (!isValidObjectId(req.query.userId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid customer ID"
        });
      }

      filter.user = req.query.userId;
    }

    if (req.query.from || req.query.to) {
      filter.createdAt = {};

      if (req.query.from) {
        const from = new Date(req.query.from);

        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date"
          });
        }

        filter.createdAt.$gte = from;
      }

      if (req.query.to) {
        const to = new Date(req.query.to);

        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date"
          });
        }

        to.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = to;
      }

      if (
        filter.createdAt.$gte &&
        filter.createdAt.$lte &&
        filter.createdAt.$gte > filter.createdAt.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Start date cannot be after end date"
        });
      }
    }

    const search = req.query.search?.trim();

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");

      const [matchingUsers, matchingProducts] = await Promise.all([
        User.find({
          $or: [
            { name: regex },
            { email: regex }
          ]
        }).select("_id"),

        Product.find({
          $or: [
            { name: regex },
            { brand: regex }
          ]
        }).select("_id")
      ]);

      filter.$or = [
        { title: regex },
        { comment: regex },
        { user: { $in: matchingUsers.map((user) => user._id) } },
        { product: { $in: matchingProducts.map((product) => product._id) } }
      ];
    }

    const [reviews, totalReviews] = await Promise.all([
      Review.find(filter)
        .populate("user", "name email")
        .populate("product", "name images price")
        .populate("order", "orderNumber")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Review.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      totalReviews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalReviews / limit),
        limit,
        hasNextPage: page * limit < totalReviews,
        hasPrevPage: page > 1
      },
      reviews
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 6. Admin - Get Review Details
const getReviewDetails = async (req, res) => {
  try {
    const { reviewId } = req.params;

    if (!isValidObjectId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID"
      });
    }

    const review = await Review.findById(reviewId)
      .populate("user", "name email")
      .populate("product", "name images price brand")
      .populate("order", "orderNumber orderStatus paymentStatus");

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found"
      });
    }

    return res.status(200).json({
      success: true,
      review
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 7. Admin - Approve or Reject Review
const updateReviewStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { reviewId } = req.params;

    if (!isValidObjectId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID"
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected"
      });
    }

    const review = await Review.findByIdAndUpdate(
      reviewId,
      { status },
      {
        new: true,
        runValidators: true
      }
    )
      .populate("user", "name email")
      .populate("product", "name images price")
      .populate("order", "orderNumber");

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: `Review ${status} successfully`,
      review
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 8. Admin - Delete Review
const adminDeleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;

    if (!isValidObjectId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID"
      });
    }

    const review = await Review.findByIdAndDelete(reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 9. Admin - Review Statistics
const getReviewStats = async (req, res) => {
  try {
    const [statusCounts, ratingCounts, ratingSummary] = await Promise.all([
      Review.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        }
      ]),

      Review.aggregate([
        {
          $match: { status: "approved" }
        },
        {
          $group: {
            _id: "$rating",
            count: { $sum: 1 }
          }
        },
        {
          $sort: { _id: -1 }
        }
      ]),

      Review.aggregate([
        {
          $match: { status: "approved" }
        },
        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
            totalReviews: { $sum: 1 }
          }
        }
      ])
    ]);

    const stats = {
      totalReviews: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      averageRating: 0,
      ratingDistribution: {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0
      }
    };

    statusCounts.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(stats, item._id)) {
        stats[item._id] = item.count;
      }

      stats.totalReviews += item.count;
    });

    ratingCounts.forEach((item) => {
      stats.ratingDistribution[item._id] = item.count;
    });

    if (ratingSummary.length) {
      stats.averageRating = Number(
        ratingSummary[0].averageRating.toFixed(1)
      );
    }

    return res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ======================================================
// PUBLIC PRODUCT RATING
// ======================================================

// 10. Get Product Average Rating
const getProductRating = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const [result] = await Review.aggregate([
      {
        $match: {
          product: new mongoose.Types.ObjectId(productId),
          status: "approved"
        }
      },
      {
        $group: {
          _id: "$product",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      averageRating: result
        ? Number(result.averageRating.toFixed(1))
        : 0,
      totalReviews: result?.totalReviews || 0
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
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
};
