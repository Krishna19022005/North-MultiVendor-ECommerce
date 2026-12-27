
const express = require("express");
const router = express.Router();

const {
  getAdminDashboardOverview,
  getAdminSalesChart,
  getAdminRecentOrders,
  getAdminTopProducts,
  getAdminRecentUsers,
  getAdminSellerStats
} = require("../controllers/adminDashboardController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("superadmin"));

router.get("/overview", getAdminDashboardOverview);

router.get("/sales", getAdminSalesChart);

router.get("/recent-orders", getAdminRecentOrders);

router.get("/top-products", getAdminTopProducts);

router.get("/recent-users", getAdminRecentUsers);

router.get("/seller-stats", getAdminSellerStats);

module.exports = router;
