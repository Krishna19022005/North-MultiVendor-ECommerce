
const express = require("express");
const router = express.Router();

const {
  checkout,
  getMyOrders,
  getSingleOrder,
  cancelOrder,

  getSellerOrders,
  getSellerOrderDetails,
  updateSellerOrderStatus,

  getAllOrders,
  getAdminOrderDetails,
  updateAdminOrderStatus,
  getAdminOrderStats
} = require("../controllers/orderController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// All order routes require authentication
router.use(protect);


// =====================================================
// CUSTOMER ROUTES
// =====================================================

router.post(
  "/checkout",
  authorizeRoles("customer"),
  checkout
);

router.get(
  "/my-orders",
  authorizeRoles("customer"),
  getMyOrders
);

router.patch(
  "/:orderId/cancel",
  authorizeRoles("customer"),
  cancelOrder
);


// =====================================================
// SELLER ROUTES
// =====================================================

router.get(
  "/seller",
  authorizeRoles("seller"),
  getSellerOrders
);

router.get(
  "/seller/:orderId",
  authorizeRoles("seller"),
  getSellerOrderDetails
);

router.patch(
  "/seller/:orderId/status",
  authorizeRoles("seller"),
  updateSellerOrderStatus
);


// =====================================================
// ADMIN ROUTES
// =====================================================

router.get(
  "/admin/stats",
  authorizeRoles("superadmin"),
  getAdminOrderStats
);

router.get(
  "/admin/all",
  authorizeRoles("superadmin"),
  getAllOrders
);

router.get(
  "/admin/:orderId",
  authorizeRoles("superadmin"),
  getAdminOrderDetails
);

router.patch(
  "/admin/:orderId/status",
  authorizeRoles("superadmin"),
  updateAdminOrderStatus
);


// =====================================================
// CUSTOMER: SINGLE ORDER DETAILS
// Keep this after the specific routes above.
// =====================================================

router.get(
  "/:orderId",
  authorizeRoles("customer"),
  getSingleOrder
);


module.exports = router;
