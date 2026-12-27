

const express = require("express");

const {
  submitInquiry,
  getMyInquiries,
  getAllInquiries,
  getInquiryDetails,
  replyToInquiry,
  updateInquiryStatus,
  deleteInquiry
} = require("../controllers/contactInquiryController");

const {
  protect,
  optionalProtect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public contact form; associates logged-in users when available
router.post("/", optionalProtect, submitInquiry);

// Customer routes
router.get("/my", protect, authorizeRoles("customer"), getMyInquiries);

// Admin routes
router.get(
  "/admin/all",
  protect,
  authorizeRoles("superadmin"),
  getAllInquiries
);

router.get(
  "/admin/:inquiryId",
  protect,
  authorizeRoles("superadmin"),
  getInquiryDetails
);

router.patch(
  "/admin/:inquiryId/reply",
  protect,
  authorizeRoles("superadmin"),
  replyToInquiry
);

router.patch(
  "/admin/:inquiryId/status",
  protect,
  authorizeRoles("superadmin"),
  updateInquiryStatus
);

router.delete(
  "/admin/:inquiryId",
  protect,
  authorizeRoles("superadmin"),
  deleteInquiry
);

module.exports = router;
