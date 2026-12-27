const express = require("express");
const router = express.Router();

const {
  createProduct,
  getMyProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");

const{
    protect,authorizeRoles
}=require("../middleware/authMiddleware");

router.post(
    "/",
    protect,
    authorizeRoles("seller"),
    createProduct
);
router.get(
  "/my-products",
  protect,
  authorizeRoles("seller"),
  getMyProducts
);

router.get(
  "/:productId",
  protect,
  authorizeRoles("seller"),
  getSingleProduct
);

router.patch(
  "/:productId",
  protect,
  authorizeRoles("seller"),
  updateProduct
);

router.delete(
  "/:productId",
  protect,
  authorizeRoles("seller"),
  deleteProduct
);


module.exports = router;