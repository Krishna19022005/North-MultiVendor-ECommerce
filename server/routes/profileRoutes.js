
const express = require("express");
const router = express.Router();

const {
  getMyProfile,
  updateMyProfile,
  changePassword,
  deactivateMyAccount
} = require("../controllers/profileController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/me", getMyProfile);

router.patch("/update", updateMyProfile);

router.patch("/change-password", changePassword);

router.patch("/deactivate", deactivateMyAccount);

module.exports = router;
