
const express = require("express");
const router = express.Router();

const {
  getMyInventory,
  getMyLowStockProducts,
  updateProductStock,
  adjustProductStock,
  getAllInventory,
  getAdminLowStockInventory,
  getAdminInventoryStats,
  getAdminInventoryDetails,
  adjustAdminProductStock
} = require("../controllers/inventoryController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");


// ======================================================
// SELLER ROUTES
// ======================================================

router.get(
  "/my",
  protect,
  authorizeRoles("seller"),
  getMyInventory
);

router.get(
  "/low-stock",
  protect,
  authorizeRoles("seller"),
  getMyLowStockProducts
);

router.patch(
  "/:productId",
  protect,
  authorizeRoles("seller"),
  updateProductStock
);

router.patch(
  "/:productId/adjust",
  protect,
  authorizeRoles("seller"),
  adjustProductStock
);


// ======================================================
// ADMIN ROUTES
// ======================================================

router.get(
  "/admin/stats",
  protect,
  authorizeRoles("superadmin"),
  getAdminInventoryStats
);

router.get(
  "/admin/all",
  protect,
  authorizeRoles("superadmin"),
  getAllInventory
);

router.get(
  "/admin/low-stock",
  protect,
  authorizeRoles("superadmin"),
  getAdminLowStockInventory
);

router.get(
  "/admin/:productId",
  protect,
  authorizeRoles("superadmin"),
  getAdminInventoryDetails
);

router.patch(
  "/admin/:productId/adjust",
  protect,
  authorizeRoles("superadmin"),
  adjustAdminProductStock
);


module.exports = router;
