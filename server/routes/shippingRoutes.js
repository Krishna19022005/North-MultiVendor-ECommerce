
const express = require("express");
const router = express.Router();

const {
  getShippingCharges,
  createShipment,
  trackOrder,
  getAllShipments,
  updateShipmentStatus
} = require("../controllers/shippingController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Public
router.get("/charges", getShippingCharges);

// Seller
router.patch(
  "/seller/:orderId/ship",
  protect,
  authorizeRoles("seller"),
  createShipment
);

// Customer
router.get(
  "/track/:orderId",
  protect,
  authorizeRoles("customer"),
  trackOrder
);

// Admin
router.get(
  "/admin/all",
  protect,
  authorizeRoles("superadmin"),
  getAllShipments
);

router.patch(
  "/admin/:orderId/status",
  protect,
  authorizeRoles("superadmin"),
  updateShipmentStatus
);

module.exports = router;
