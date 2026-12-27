
const mongoose = require("mongoose");
const Product = require("../models/Product");

const DEFAULT_THRESHOLD = 5;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getPagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const requestedLimit = Number.parseInt(query.limit, 10) || DEFAULT_LIMIT;
  const limit = Math.min(Math.max(1, requestedLimit), MAX_LIMIT);

  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
};

const getThreshold = (query) => {
  const threshold = Number(query.threshold ?? DEFAULT_THRESHOLD);

  if (!Number.isInteger(threshold) || threshold < 0) {
    return null;
  }

  return threshold;
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sendPaginatedProducts = async ({
  res,
  filter,
  page,
  limit,
  sort = { stock: 1 },
  populate = []
}) => {
  const [products, totalProducts] = await Promise.all([
    Product.find(filter)
      .select("name brand price stock status images category seller store createdAt updatedAt")
      .populate("category", "name")
      .populate(populate)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter)
  ]);

  return res.status(200).json({
    success: true,
    totalProducts,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalProducts / limit),
      limit,
      hasNextPage: page * limit < totalProducts,
      hasPrevPage: page > 1
    },
    products
  });
};


// ======================================================
// SELLER INVENTORY
// ======================================================

// 1. Get Seller's Inventory
const getMyInventory = async (req, res) => {
  try {
    const products = await Product.find({
      seller: req.user._id
    })
      .select("name price stock status images category")
      .populate("category", "name")
      .sort({ stock: 1 });

    res.status(200).json({
      success: true,
      totalProducts: products.length,
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Get Seller's Low Stock Products
const getMyLowStockProducts = async (req, res) => {
  try {
    const threshold = getThreshold(req.query);

    if (threshold === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock threshold"
      });
    }

    const products = await Product.find({
      seller: req.user._id,
      stock: { $lte: threshold },
      status: { $ne: "archived" }
    })
      .select("name price stock status images")
      .sort({ stock: 1 });

    res.status(200).json({
      success: true,
      threshold,
      totalLowStockProducts: products.length,
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Update Product Stock
const updateProductStock = async (req, res) => {
  try {
    const { stock } = req.body;

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer"
      });
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.productId,
        seller: req.user._id
      },
      { stock },
      {
        new: true,
        runValidators: true
      }
    ).select("name price stock status");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product stock updated successfully",
      product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 4. Increase or Decrease Product Stock
const adjustProductStock = async (req, res) => {
  try {
    const { action, quantity } = req.body;

    if (!["increase", "decrease"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be increase or decrease"
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
      });
    }

    const update = action === "increase"
      ? { $inc: { stock: quantity } }
      : { $inc: { stock: -quantity } };

    const filter = {
      _id: req.params.productId,
      seller: req.user._id
    };

    if (action === "decrease") {
      filter.stock = { $gte: quantity };
    }

    const product = await Product.findOneAndUpdate(
      filter,
      update,
      {
        new: true,
        runValidators: true
      }
    ).select("name price stock status");

    if (!product) {
      const exists = await Product.exists({
        _id: req.params.productId,
        seller: req.user._id
      });

      return res.status(exists ? 400 : 404).json({
        success: false,
        message: exists ? "Insufficient stock" : "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Stock adjusted successfully",
      product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ======================================================
// ADMIN INVENTORY
// ======================================================

// Build common filters for admin inventory queries
const buildAdminInventoryFilter = (query) => {
  const filter = {};

  const search = query.search?.trim();

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    filter.$or = [
      { name: searchRegex },
      { brand: searchRegex }
    ];
  }

  if (query.sellerId) {
    if (!isValidObjectId(query.sellerId)) {
      return { error: "Invalid seller ID" };
    }

    filter.seller = query.sellerId;
  }

  if (query.storeId) {
    if (!isValidObjectId(query.storeId)) {
      return { error: "Invalid store ID" };
    }

    filter.store = query.storeId;
  }

  if (query.status && query.status !== "all") {
    if (!["draft", "active", "archived"].includes(query.status)) {
      return { error: "Invalid product status" };
    }

    filter.status = query.status;
  }

  const threshold = getThreshold(query);

  if (threshold === null) {
    return { error: "Invalid stock threshold" };
  }

  switch (query.stockLevel) {
    case "in-stock":
      filter.stock = { $gt: threshold };
      break;

    case "low-stock":
      filter.stock = { $gt: 0, $lte: threshold };
      filter.status = { $ne: "archived" };
      break;

    case "out-of-stock":
      filter.stock = 0;
      filter.status = { $ne: "archived" };
      break;

    case undefined:
    case "":
    case "all":
      break;

    default:
      return { error: "Invalid stock level filter" };
  }

  return { filter, threshold };
};


// 5. Admin - Get All Inventory
const getAllInventory = async (req, res) => {
  try {
    const { page, limit } = getPagination(req.query);
    const result = buildAdminInventoryFilter(req.query);

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error
      });
    }

    return await sendPaginatedProducts({
      res,
      filter: result.filter,
      page,
      limit,
      populate: [
        { path: "seller", select: "name email" },
        { path: "store", select: "name" }
      ]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 6. Admin - Get All Low Stock Products
const getAdminLowStockInventory = async (req, res) => {
  try {
    const threshold = getThreshold(req.query);

    if (threshold === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock threshold"
      });
    }

    const { page, limit } = getPagination(req.query);
    const result = buildAdminInventoryFilter({
      ...req.query,
      stockLevel: "low-stock",
      threshold
    });

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error
      });
    }

    const [products, totalLowStockProducts] = await Promise.all([
      Product.find(result.filter)
        .select("name brand price stock status images category seller store createdAt updatedAt")
        .populate("category", "name")
        .populate("seller", "name email")
        .populate("store", "name")
        .sort({ stock: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Product.countDocuments(result.filter)
    ]);

    res.status(200).json({
      success: true,
      threshold,
      totalLowStockProducts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalLowStockProducts / limit),
        limit,
        hasNextPage: page * limit < totalLowStockProducts,
        hasPrevPage: page > 1
      },
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 7. Admin - Get Inventory Statistics
const getAdminInventoryStats = async (req, res) => {
  try {
    const threshold = getThreshold(req.query);

    if (threshold === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock threshold"
      });
    }

    const [stats] = await Product.aggregate([
      {
        $group: {
          _id: null,

          totalProducts: { $sum: 1 },
          totalStockUnits: { $sum: "$stock" },

          activeProducts: {
            $sum: {
              $cond: [{ $eq: ["$status", "active"] }, 1, 0]
            }
          },

          draftProducts: {
            $sum: {
              $cond: [{ $eq: ["$status", "draft"] }, 1, 0]
            }
          },

          archivedProducts: {
            $sum: {
              $cond: [{ $eq: ["$status", "archived"] }, 1, 0]
            }
          },

          outOfStockProducts: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$stock", 0] },
                    { $ne: ["$status", "archived"] }
                  ]
                },
                1,
                0
              ]
            }
          },

          lowStockProducts: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ["$stock", 0] },
                    { $lte: ["$stock", threshold] },
                    { $ne: ["$status", "archived"] }
                  ]
                },
                1,
                0
              ]
            }
          },

          inStockProducts: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ["$stock", threshold] },
                    { $ne: ["$status", "archived"] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalProducts: 1,
          totalStockUnits: 1,
          activeProducts: 1,
          draftProducts: 1,
          archivedProducts: 1,
          outOfStockProducts: 1,
          lowStockProducts: 1,
          inStockProducts: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      threshold,
      stats: stats || {
        totalProducts: 0,
        totalStockUnits: 0,
        activeProducts: 0,
        draftProducts: 0,
        archivedProducts: 0,
        outOfStockProducts: 0,
        lowStockProducts: 0,
        inStockProducts: 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 8. Admin - Get Single Product Inventory Details
const getAdminInventoryDetails = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(productId)
      .populate("category", "name")
      .populate("seller", "name email")
      .populate("store", "name")
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 9. Admin - Increase or Decrease Product Stock
const adjustAdminProductStock = async (req, res) => {
  try {
    const { productId } = req.params;
    const { action, quantity } = req.body;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    if (!["increase", "decrease"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be increase or decrease"
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
      });
    }

    const filter = { _id: productId };

    const update = action === "increase"
      ? { $inc: { stock: quantity } }
      : { $inc: { stock: -quantity } };

    // Atomic condition prevents stock from becoming negative.
    if (action === "decrease") {
      filter.stock = { $gte: quantity };
    }

    const product = await Product.findOneAndUpdate(
      filter,
      update,
      {
        new: true,
        runValidators: true
      }
    )
      .select("name brand price stock status images seller store")
      .populate("seller", "name email")
      .populate("store", "name");

    if (!product) {
      const exists = await Product.exists({ _id: productId });

      return res.status(exists ? 400 : 404).json({
        success: false,
        message: exists
          ? "Insufficient stock. Stock cannot become negative."
          : "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: `Stock ${action}d successfully`,
      product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getMyInventory,
  getMyLowStockProducts,
  updateProductStock,
  adjustProductStock,

  getAllInventory,
  getAdminLowStockInventory,
  getAdminInventoryStats,
  getAdminInventoryDetails,
  adjustAdminProductStock
};
