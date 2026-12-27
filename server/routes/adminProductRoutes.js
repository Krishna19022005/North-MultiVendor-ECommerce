const express = require("express");
const router = express.Router();

const {
  getAllProducts,
  getProductDetails,
  updateProductStatus,
  deleteProduct,
  getProductStats,
} = require("../controllers/adminProductController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("superadmin"));

// Keep /stats before /:productId
router.get("/stats", getProductStats);

router.get("/", getAllProducts);
router.get("/:productId", getProductDetails);
router.patch("/:productId/status", updateProductStatus);
router.delete("/:productId", deleteProduct);

module.exports = router;