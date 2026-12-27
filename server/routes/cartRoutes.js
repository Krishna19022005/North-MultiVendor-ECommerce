
const express = require("express");
const router = express.Router();

const {
  addToCart,
  getMyCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  getCartCount
} = require("../controllers/cartController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.use(protect, authorizeRoles("customer"));

router.post("/add", addToCart);
router.get("/", getMyCart);
router.patch("/update/:productId", updateCartQuantity);
router.delete("/remove/:productId", removeFromCart);
router.delete("/clear", clearCart);
router.get("/count", getCartCount);

module.exports = router;
