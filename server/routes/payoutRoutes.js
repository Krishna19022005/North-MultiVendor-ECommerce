
const express = require("express");
const router = express.Router();

const {
  getSellerEarnings,
  requestSellerPayout,
  getMyPayouts,
  getAllPayouts,
  getPayoutDetails,
  processPayout,
  getPayoutStats
} = require("../controllers/payoutController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");


// ======================================================
// SELLER ROUTES
// ======================================================

router.get(
  "/earnings",
  protect,
  authorizeRoles("seller"),
  getSellerEarnings
);

router.post(
  "/request",
  protect,
  authorizeRoles("seller"),
  requestSellerPayout
);

router.get(
  "/my",
  protect,
  authorizeRoles("seller"),
  getMyPayouts
);


// ======================================================
// ADMIN ROUTES
// ======================================================

router.get(
  "/admin/stats",
  protect,
  authorizeRoles("superadmin"),
  getPayoutStats
);

router.get(
  "/admin/all",
  protect,
  authorizeRoles("superadmin"),
  getAllPayouts
);

router.get(
  "/admin/:payoutId",
  protect,
  authorizeRoles("superadmin"),
  getPayoutDetails
);

router.patch(
  "/admin/:payoutId/process",
  protect,
  authorizeRoles("superadmin"),
  processPayout
);


module.exports = router;
