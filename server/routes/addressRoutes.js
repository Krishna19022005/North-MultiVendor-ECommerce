
const express = require("express");
const router = express.Router();

const {
  addAddress,
  getMyAddresses,
  getSingleAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
} = require("../controllers/addressController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("customer"));

router.post("/", addAddress);
router.get("/", getMyAddresses);
router.get("/:addressId", getSingleAddress);
router.patch("/:addressId", updateAddress);
router.delete("/:addressId", deleteAddress);
router.patch("/:addressId/default", setDefaultAddress);

module.exports = router;
