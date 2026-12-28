
const express = require("express");
const router = express.Router();

const {
  createProduct,
  getMyProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
  getSinglePublicProduct,
  getProductsByCategory,
  getFeaturedProducts,
  getRelatedProducts,
} = require("../controllers/productController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Public product routes
router.get("/featured", getFeaturedProducts);
router.get("/category/:categoryId", getProductsByCategory);
router.get("/:productId/related", getRelatedProducts);
router.get("/", getAllProducts);
router.get("/:productId", getSinglePublicProduct);

// Seller product routes
router.post(
  "/",
  protect,
  authorizeRoles("seller"),
  createProduct
);

router.get(
  "/my-products",
  protect,
  authorizeRoles("seller"),
  getMyProducts
);

router.get(
  "/seller/:productId",
  protect,
  authorizeRoles("seller"),
  getSingleProduct
);

router.patch(
  "/:productId",
  protect,
  authorizeRoles("seller"),
  updateProduct
);

router.delete(
  "/:productId",
  protect,
  authorizeRoles("seller"),
  deleteProduct
);

module.exports = router;
