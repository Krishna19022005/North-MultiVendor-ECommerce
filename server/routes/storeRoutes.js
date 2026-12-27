const express = require("express");
const router = express.Router();

const {
  getMyStore,
  updateMyStore,
  getPublicStores,
  getPublicStoreBySlug,
  getPublicStoreProducts
} = require("../controllers/storeController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Public routes
router.get("/public", getPublicStores);
router.get("/:slug/products", getPublicStoreProducts);
router.get("/:slug", getPublicStoreBySlug);

// Seller routes
router.get(
  "/my-store",
  protect,
  authorizeRoles("seller"),
  getMyStore
);

router.patch(
  "/my-store",
  protect,
  authorizeRoles("seller"),
  updateMyStore
);

module.exports = router;