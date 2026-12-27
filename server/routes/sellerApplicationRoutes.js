
const express = require("express");
const router = express.Router();

const {
  submitSellerApplication,
  getSellerApplicationStatus
} = require("../controllers/sellerApplicationController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.post(
  "/apply",
  protect,
  authorizeRoles("customer"),
  submitSellerApplication
);

router.get(
  "/status",
  protect,
  authorizeRoles("customer", "seller"),
  getSellerApplicationStatus
);

module.exports = router;
