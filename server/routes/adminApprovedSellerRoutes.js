
const express = require("express");
const router = express.Router();

const {
  getAllApprovedSellers,
  getApprovedSellerDetails,
  updateSellerAccountStatus,
  updateSellerStoreStatus,
} = require("../controllers/adminApprovedSellerController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("superadmin"));

router.get("/approved", getAllApprovedSellers);
router.get("/approved/:sellerId", getApprovedSellerDetails);

router.patch(
  "/approved/:sellerId/account-status",
  updateSellerAccountStatus
);

router.patch(
  "/approved/:sellerId/store-status",
  updateSellerStoreStatus
);

module.exports = router;
