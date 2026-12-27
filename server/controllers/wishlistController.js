const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
//mistral api
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required"
      });
    }

    const product = await Product.findOne({
      _id: productId,
      status: "active"
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not available"
      });
    }

    let wishlist = await Wishlist.findOne({
      user: req.user._id
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user._id,
        products: [productId]
      });
    } else {
      if (wishlist.products.includes(productId)) {
        return res.status(400).json({
          success: false,
          message: "Product already in wishlist"
        });
      }

      wishlist.products.push(productId);
      await wishlist.save();
    }

    return res.status(200).json({
      success: true,
      message: "Product added to wishlist",
      wishlist
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add product to wishlist"
    });
  }
};


const getMyWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.user._id
    }).populate({
      path: "products",
      match: { status: "active" },
      select: "name price images stock"
    });

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        total: 0,
        wishlist: []
      });
    }

    return res.status(200).json({
      success: true,
      total: wishlist.products.length,
      wishlist: wishlist.products
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch wishlist"
    });
  }
};


const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({
      user: req.user._id
    });

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found"
      });
    }

    wishlist.products = wishlist.products.filter(
      id => id.toString() !== productId
    );

    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: "Product removed from wishlist",
      wishlist
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove product"
    });
  }
};


const clearWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.user._id
    });

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        message: "Wishlist is already empty"
      });
    }

    wishlist.products = [];

    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: "Wishlist cleared successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to clear wishlist"
    });
  }
};


const moveToCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findOne({
      _id: productId,
      status: "active"
    }).populate({
      path: "store",
      match: { status: "active" }
    });

    if (!product || !product.store) {
      return res.status(404).json({
        success: false,
        message: "Product not available"
      });
    }

    if (product.stock < 1) {
      return res.status(400).json({
        success: false,
        message: "Product is out of stock"
      });
    }

    const wishlist = await Wishlist.findOne({
      user: req.user._id
    });

    if (
      !wishlist ||
      !wishlist.products.some(
        id => id.toString() === productId
      )
    ) {
      return res.status(404).json({
        success: false,
        message: "Product not found in wishlist"
      });
    }

    let cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: []
      });
    }

    const cartItem = cart.items.find(
      item => item.product.toString() === productId
    );

    if (cartItem) {
      if (cartItem.quantity + 1 > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Not enough stock available"
        });
      }

      cartItem.quantity += 1;
    } else {
      cart.items.push({
        product: productId,
        quantity: 1
      });
    }

    await cart.save();

    wishlist.products = wishlist.products.filter(
      id => id.toString() !== productId
    );

    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: "Product moved to cart successfully",
      cart
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to move product to cart"
    });
  }
};


module.exports = {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
  clearWishlist,
  moveToCart
};
