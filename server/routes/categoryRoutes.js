
const express = require("express");
const router = express.Router();

const {
  getAllCategories,
  getAdminCategories,
  getAdminCategoryDetails,
  getAdminCategoryStats,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Public: active categories only
router.get("/", getAllCategories);

// Protect all admin category routes below
router.use(protect, authorizeRoles("superadmin"));

// Admin routes
router.get("/admin/stats", getAdminCategoryStats);
router.get("/admin", getAdminCategories);
router.get("/admin/:categoryId", getAdminCategoryDetails);

// Existing admin operations
router.post("/", createCategory);
router.patch("/:categoryId", updateCategory);
router.delete("/:categoryId", deleteCategory);

module.exports = router;
