
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUserDetails,
  updateUserStatus,
  getUserStats
} = require("../controllers/adminUserController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// All routes require superadmin access
router.use(protect, authorizeRoles("superadmin"));

router.get("/", getAllUsers);
router.get("/:userId", getUserDetails);
router.patch("/:userId/status", updateUserStatus);
router.get("/stats", getUserStats);
module.exports = router;
