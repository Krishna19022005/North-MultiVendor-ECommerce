
const express = require("express");
const router = express.Router();

const {
  createRazorpayOrder,
  verifyPayment,
  handlePaymentWebhook,
  getPaymentDetails,
  updateCODPayment,
  initiateRefund
} = require("../controllers/paymentController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Webhook - no user login required
router.post("/webhook", handlePaymentWebhook);

// Customer payment routes
router.post(
  "/create-order",
  protect,
  authorizeRoles("customer"),
  createRazorpayOrder
);

router.post(
  "/verify",
  protect,
  authorizeRoles("customer"),
  verifyPayment
);

router.get(
  "/:orderId",
  protect,
  getPaymentDetails
);

// Admin payment routes
router.patch(
  "/:orderId/cod",
  protect,
  authorizeRoles("superadmin"),
  updateCODPayment
);

router.post(
  "/:orderId/refund",
  protect,
  authorizeRoles("superadmin"),
  initiateRefund
);

module.exports = router;
