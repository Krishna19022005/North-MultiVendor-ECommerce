
const express = require("express");
const router = express.Router();

const {
  getAllSellerApplications,
  reviewSellerApplication
} = require("../controllers/adminSellerController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.get("/applications", getAllSellerApplications);

router.patch(
  "/applications/:applicationId/review",
  protect,
  authorizeRoles("superadmin"),
  reviewSellerApplication
);

module.exports = router;
