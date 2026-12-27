
const express = require("express");
const router = express.Router();

const {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
  clearWishlist,
  moveToCart
} = require("../controllers/wishlistController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("customer"));

router.post("/add", addToWishlist);
router.get("/", getMyWishlist);
router.delete("/remove/:productId", removeFromWishlist);
router.delete("/clear", clearWishlist);
router.post("/move-to-cart/:productId", moveToCart);

module.exports = router;
