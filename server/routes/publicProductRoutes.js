const express = require("express");
const router = express.Router();

const {
  getAllProducts,
  getSinglePublicProduct,
  getProductsByCategory,
  getFeaturedProducts,
  getRelatedProducts
} = require("../controllers/productController");

router.get("/", getAllProducts);
router.get("/:productId", getSinglePublicProduct);
router.get("/category/:categoryId", getProductsByCategory);
router.get("/featured", getFeaturedProducts);
router.get("/:productId/related", getRelatedProducts);
module.exports = router;
