
const express = require("express");
const router = express.Router();

const {
  uploadProductImages,
  deleteProductImage,
  uploadStoreImage
} = require("../controllers/uploadController");

const upload = require("../config/multer");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Product Image Routes
router.post(
  "/products/:productId/images",
  protect,
  authorizeRoles("seller"),
  upload.array("images", 10),
  uploadProductImages
);

router.delete(
  "/products/:productId/images",
  protect,
  authorizeRoles("seller"),
  deleteProductImage
);

// Store Logo and Banner
router.post(
  "/store",
  protect,
  authorizeRoles("seller"),
  upload.single("image"),
  uploadStoreImage
);

module.exports = router;
