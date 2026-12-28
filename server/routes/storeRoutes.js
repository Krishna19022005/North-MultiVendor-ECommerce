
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

// Seller routes — MUST come before /:slug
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

// Public routes
router.get("/public", getPublicStores);

router.get(
  "/:slug/products",
  getPublicStoreProducts
);

router.get(
  "/:slug",
  getPublicStoreBySlug
);

module.exports = router;
