const mongoose = require("mongoose");
const Product = require("../models/Product");

const VALID_STATUSES = ["draft", "active", "archived"];

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET /api/admin/products
// Get all products with search, filters and pagination
const getAllProducts = async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      seller = "",
      status = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const perPage = Math.min(
      50,
      Math.max(1, Number.parseInt(limit, 10) || 10)
    );

    const filter = {};

    if (search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { brand: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    if (category) {
      if (!isValidObjectId(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID.",
        });
      }

      filter.category = category;
    }

    if (seller) {
      if (!isValidObjectId(seller)) {
        return res.status(400).json({
          success: false,
          message: "Invalid seller ID.",
        });
      }

      filter.seller = seller;
    }

    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product status.",
        });
      }

      filter.status = status;
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .populate("seller", "name email")
        .populate("store", "name slug status")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage)
        .lean(),

      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      limit: perPage,
      pages: Math.ceil(total / perPage),
      products,
    });
  } catch (error) {
    console.error("Admin get all products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products.",
    });
  }
};

// GET /api/admin/products/:productId
// Get complete product details
const getProductDetails = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(productId)
      .populate("category", "name slug")
      .populate("seller", "name email createdAt")
      .populate("store", "name slug description logo banner contactEmail phone status")
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Admin get product details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product details.",
    });
  }
};

// PATCH /api/admin/products/:productId/status
// Update product status
const updateProductStatus = async (req, res) => {
  try {
    const { productId } = req.params;
    const { status } = req.body;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be draft, active, or archived.",
      });
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      { $set: { status } },
      { new: true, runValidators: true }
    )
      .populate("category", "name slug")
      .populate("seller", "name email")
      .populate("store", "name slug");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product status updated successfully.",
      product,
    });
  } catch (error) {
    console.error("Admin update product status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product status.",
    });
  }
};

// DELETE /api/admin/products/:productId
// Permanently delete a product
const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findByIdAndDelete(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
      deletedProductId: productId,
    });
  } catch (error) {
    console.error("Admin delete product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product.",
    });
  }
};

// GET /api/admin/products/stats
// Platform-wide product statistics
const getProductStats = async (req, res) => {
  try {
    const [overall, statusBreakdown] = await Promise.all([
      Product.aggregate([
        {
          $group: {
            _id: null,
            totalProducts: { $sum: 1 },
            totalStock: { $sum: "$stock" },
            inventoryValue: {
              $sum: { $multiply: ["$price", "$stock"] },
            },
            featuredProducts: {
              $sum: { $cond: ["$isFeatured", 1, 0] },
            },
            outOfStockProducts: {
              $sum: { $cond: [{ $lte: ["$stock", 0] }, 1, 0] },
            },
          },
        },
      ]),

      Product.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const totals = overall[0] || {
      totalProducts: 0,
      totalStock: 0,
      inventoryValue: 0,
      featuredProducts: 0,
      outOfStockProducts: 0,
    };

    const byStatus = {
      draft: 0,
      active: 0,
      archived: 0,
    };

    statusBreakdown.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(byStatus, item._id)) {
        byStatus[item._id] = item.count;
      }
    });

    return res.status(200).json({
      success: true,
      stats: {
        ...totals,
        byStatus,
      },
    });
  } catch (error) {
    console.error("Admin product stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product statistics.",
    });
  }
};

module.exports = {
  getAllProducts,
  getProductDetails,
  updateProductStatus,
  deleteProduct,
  getProductStats,
};