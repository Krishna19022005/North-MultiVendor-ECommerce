const express = require("express");
const router = express.Router();

const {
  getAllProducts,
  getSinglePublicProduct,
  getProductsByCategory,
  getFeaturedProducts,
  getRelatedProducts
} = require("../controllers/productController");

// Specific routes first
router.get("/featured", getFeaturedProducts);
router.get("/category/:categoryId", getProductsByCategory);
router.get("/:productId/related", getRelatedProducts);

// General routes last
router.get("/", getAllProducts);
router.get("/:productId", getSinglePublicProduct);

module.exports = router;