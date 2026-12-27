const Cart = require("../models/Cart");
const Product = require("../models/Product");

const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    
    if (!productId || !Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or quantity"
      });
    }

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

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: []
      });
    }

    const item = cart.items.find(
      item => item.product.toString() === productId
    );

    if (item) {
      if (item.quantity + Number(quantity) > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Not enough stock available"
        });
      }

      item.quantity += Number(quantity);
    } else {
      if (Number(quantity) > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Not enough stock available"
        });
      }

      cart.items.push({
        product: productId,
        quantity: Number(quantity)
      });
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add product to cart"
    });
  }
};

const getMyCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id
    }).populate({
      path: "items.product",
      select: "name price images stock status"
    });

    if (!cart) {
      return res.status(200).json({
        success: true,
        totalItems: 0,
        subtotal: 0,
        cart: {
          items: []
        }
      });
    }

    const subtotal = cart.items.reduce((total, item) => {
      if (!item.product) return total;

      return total + item.product.price * item.quantity;
    }, 0);

    return res.status(200).json({
      success: true,
      totalItems: cart.items.reduce(
        (total, item) => total + item.quantity,
        0
      ),
      subtotal,
      cart
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart"
    });
  }
};


const updateCartQuantity = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity"
      });
    }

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

    if (Number(quantity) > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Not enough stock available"
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    const item = cart.items.find(
      item => item.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart"
      });
    }

    item.quantity = Number(quantity);

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated",
      cart
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update cart"
    });
  }
};


const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    const itemExists = cart.items.some(
      item => item.product.toString() === productId
    );

    if (!itemExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart"
      });
    }

    cart.items = cart.items.filter(
      item => item.product.toString() !== productId
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product removed from cart",
      cart
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove product"
    });
  }
};


const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    cart.items = [];

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to clear cart"
    });
  }
};


const getCartCount = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id
    });

    const count = cart
      ? cart.items.reduce(
          (total, item) => total + item.quantity,
          0
        )
      : 0;

    return res.status(200).json({
      success: true,
      count
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get cart count"
    });
  }
};


module.exports = {
  addToCart,
  getMyCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  getCartCount
};
