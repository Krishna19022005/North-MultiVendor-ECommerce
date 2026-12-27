
const mongoose = require("mongoose");
const User = require("../models/User");
const Store = require("../models/Store");

// GET /api/admin/sellers/approved
// Get all approved sellers with their stores

const getAllApprovedSellers = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      storeStatus = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {
      roles: "seller",
    };

    // Account status filter
    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    } else if (status) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller account status",
      });
    }

    // Search filter
    if (search.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { name: regex },
        { email: regex },
      ];
    }

    // Apply store status filter to the seller query
    if (storeStatus) {
      if (!["active", "suspended", "inactive"].includes(storeStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid store status",
        });
      }

      const matchingStores = await Store.find({
        status: storeStatus,
      }).select("seller");

      const matchingSellerIds = matchingStores.map(
        (store) => store.seller
      );

      filter._id = { $in: matchingSellerIds };
    }

    const [sellers, totalSellers] = await Promise.all([
      User.find(filter)
        .select("name email roles isActive createdAt")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage)
        .lean(),

      User.countDocuments(filter),
    ]);

    const sellerIds = sellers.map((seller) => seller._id);

    const stores = await Store.find({
      seller: { $in: sellerIds },
    }).lean();

    const storeMap = new Map(
      stores.map((store) => [String(store.seller), store])
    );

    const results = sellers.map((seller) => ({
      ...seller,
      store: storeMap.get(String(seller._id)) || null,
    }));

    return res.status(200).json({
      success: true,
      sellers: results,
      pagination: {
        totalSellers,
        currentPage,
        totalPages: Math.ceil(totalSellers / perPage),
        limit: perPage,
      },
    });
  } catch (error) {
    console.error("Get approved sellers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch approved sellers",
    });
  }
};


// GET /api/admin/sellers/approved/:sellerId
// Get seller details and associated store
const getApprovedSellerDetails = async (req, res) => {
  try {
    const { sellerId } = req.params;

    if (!mongoose.isValidObjectId(sellerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller ID",
      });
    }

    const seller = await User.findOne({
      _id: sellerId,
      roles: "seller",
    })
      .select("name email roles isActive createdAt updatedAt")
      .lean();

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found",
      });
    }

    const store = await Store.findOne({
      seller: seller._id,
    }).lean();

    return res.status(200).json({
      success: true,
      seller: {
        ...seller,
        store: store || null,
      },
    });
  } catch (error) {
    console.error("Get approved seller details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch seller details",
    });
  }
};

// PATCH /api/admin/sellers/approved/:sellerId/account-status
// Activate or deactivate seller account
const updateSellerAccountStatus = async (req, res) => {
  try {
    const { sellerId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(sellerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean",
      });
    }

    if (String(req.user._id) === String(sellerId)) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own account status",
      });
    }

    const seller = await User.findOne({
      _id: sellerId,
      roles: "seller",
    });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found",
      });
    }

    if (seller.roles.includes("superadmin")) {
      return res.status(403).json({
        success: false,
        message: "Superadmin accounts cannot be modified here",
      });
    }

    seller.isActive = isActive;
    await seller.save();

    return res.status(200).json({
      success: true,
      message: `Seller account ${isActive ? "activated" : "deactivated"} successfully`,
      seller: {
        _id: seller._id,
        name: seller.name,
        email: seller.email,
        roles: seller.roles,
        isActive: seller.isActive,
      },
    });
  } catch (error) {
    console.error("Update seller account status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update seller account status",
    });
  }
};

// PATCH /api/admin/sellers/approved/:sellerId/store-status
// Change store status independently of seller account status
const updateSellerStoreStatus = async (req, res) => {
  try {
    const { sellerId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(sellerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller ID",
      });
    }

    if (!["active", "suspended", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid store status",
      });
    }

    const seller = await User.findOne({
      _id: sellerId,
      roles: "seller",
    }).select("_id");

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found",
      });
    }

    const store = await Store.findOneAndUpdate(
      { seller: seller._id },
      { status },
      { new: true, runValidators: true }
    );

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found for this seller",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Store ${status} successfully`,
      store,
    });
  } catch (error) {
    console.error("Update seller store status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update store status",
    });
  }
};

module.exports = {
  getAllApprovedSellers,
  getApprovedSellerDetails,
  updateSellerAccountStatus,
  updateSellerStoreStatus,
};
