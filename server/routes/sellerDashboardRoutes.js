
const express = require("express");
const router = express.Router();

const {
  getSellerDashboardOverview,
  getSellerSalesChart,
  getSellerRecentOrders,
  getSellerTopProducts,
  getSellerLowStockProducts,
  getSellerOrderStats
} = require("../controllers/sellerDashboardController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("seller"));

router.get("/overview", getSellerDashboardOverview);

router.get("/sales", getSellerSalesChart);

router.get("/recent-orders", getSellerRecentOrders);

router.get("/top-products", getSellerTopProducts);

router.get("/low-stock", getSellerLowStockProducts);

router.get("/order-stats", getSellerOrderStats);

module.exports = router;
