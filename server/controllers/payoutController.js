
const mongoose = require("mongoose");
const Payout = require("../models/Payout");
const Order = require("../models/Order");
const Store = require("../models/Store");
const User = require("../models/User");

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getPagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const requestedLimit = Number.parseInt(query.limit, 10) || DEFAULT_LIMIT;
  const limit = Math.min(Math.max(1, requestedLimit), MAX_LIMIT);

  return { page, limit, skip: (page - 1) * limit };
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


// ======================================================
// SELLER: ELIGIBLE EARNINGS
// ======================================================

const getEligibleEarnings = async (sellerId) => {
  const orders = await Order.find({
    paymentStatus: "paid",
    sellerOrders: {
      $elemMatch: {
        seller: sellerId,
        status: "delivered"
      }
    }
  });

  const existingPayouts = await Payout.find({
    seller: sellerId,
    status: { $in: ["pending", "processing", "paid"] }
  }).select("orders");

  const alreadyRequestedOrders = new Set(
    existingPayouts.flatMap((payout) =>
      payout.orders.map((orderId) => orderId.toString())
    )
  );

  let totalEarnings = 0;
  const availableOrders = [];
  let availableGross = 0;

  orders.forEach((order) => {
    const sellerOrder = order.sellerOrders.find(
      (item) =>
        item.seller.toString() === sellerId.toString() &&
        item.status === "delivered"
    );

    if (!sellerOrder) return;

    totalEarnings += sellerOrder.subtotal;

    if (!alreadyRequestedOrders.has(order._id.toString())) {
      availableOrders.push(order);
      availableGross += sellerOrder.subtotal;
    }
  });

  const commissionRate = Number(
    process.env.PLATFORM_COMMISSION_RATE || 10
  );

  const commissionAmount = Number(
    ((availableGross * commissionRate) / 100).toFixed(2)
  );

  const netAmount = Number(
    (availableGross - commissionAmount).toFixed(2)
  );

  return {
    totalEarnings,
    availableOrders,
    availableGross,
    commissionRate,
    commissionAmount,
    netAmount
  };
};


// ======================================================
// SELLER ROUTES
// ======================================================

// 1. Get Seller Earnings
const getSellerEarnings = async (req, res) => {
  try {
    const sellerId = req.user._id;
    const earnings = await getEligibleEarnings(sellerId);

    const payouts = await Payout.find({ seller: sellerId });

    const totalPaidOut = payouts
      .filter((payout) => payout.status === "paid")
      .reduce((sum, payout) => sum + payout.netAmount, 0);

    const pendingPayout = payouts
      .filter((payout) =>
        ["pending", "processing"].includes(payout.status)
      )
      .reduce((sum, payout) => sum + payout.netAmount, 0);

    return res.status(200).json({
      success: true,
      earnings: {
        totalEarnings: earnings.totalEarnings,
        availableGross: earnings.availableGross,
        commissionRate: earnings.commissionRate,
        commissionAmount: earnings.commissionAmount,
        availableNet: earnings.netAmount,
        totalPaidOut,
        pendingPayout
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Request Seller Payout
const requestSellerPayout = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const store = await Store.findOne({
      seller: sellerId,
      status: "active"
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Active store not found"
      });
    }

    const earnings = await getEligibleEarnings(sellerId);

    if (!earnings.availableOrders.length || earnings.netAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "No available earnings for payout"
      });
    }

    const payout = await Payout.create({
      payoutNumber: `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      seller: sellerId,
      store: store._id,
      orders: earnings.availableOrders.map((order) => order._id),
      grossAmount: earnings.availableGross,
      commissionAmount: earnings.commissionAmount,
      netAmount: earnings.netAmount,
      status: "pending"
    });

    return res.status(201).json({
      success: true,
      message: "Payout request submitted successfully",
      payout
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Get Seller Payout History
const getMyPayouts = async (req, res) => {
  try {
    const payouts = await Payout.find({
      seller: req.user._id
    })
      .populate("store", "name")
      .populate("orders", "orderNumber totalAmount")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalPayouts: payouts.length,
      payouts
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ======================================================
// ADMIN ROUTES
// ======================================================

// 4. Admin - Get All Payouts
const getAllPayouts = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};

    const allowedStatuses = [
      "pending",
      "processing",
      "paid",
      "failed"
    ];

    if (req.query.status && req.query.status !== "all") {
      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payout status"
        });
      }

      filter.status = req.query.status;
    }

    if (req.query.sellerId) {
      if (!isValidObjectId(req.query.sellerId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid seller ID"
        });
      }

      filter.seller = req.query.sellerId;
    }

    if (req.query.from || req.query.to) {
      filter.createdAt = {};

      if (req.query.from) {
        const from = new Date(req.query.from);

        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date"
          });
        }

        filter.createdAt.$gte = from;
      }

      if (req.query.to) {
        const to = new Date(req.query.to);

        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date"
          });
        }

        to.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = to;
      }

      if (
        filter.createdAt.$gte &&
        filter.createdAt.$lte &&
        filter.createdAt.$gte > filter.createdAt.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Start date cannot be after end date"
        });
      }
    }

    const search = req.query.search?.trim();

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");

      const matchingUsers = await User.find({
        $or: [
          { name: regex },
          { email: regex }
        ]
      }).select("_id");

      const matchingSellerIds = matchingUsers.map((user) => user._id);

      filter.$or = [
        { payoutNumber: regex },
        { transactionReference: regex },
        { seller: { $in: matchingSellerIds } }
      ];
    }

    const [payouts, totalPayouts] = await Promise.all([
      Payout.find(filter)
        .populate("seller", "name email")
        .populate("store", "name")
        .populate("orders", "orderNumber totalAmount")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Payout.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      totalPayouts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPayouts / limit),
        limit,
        hasNextPage: page * limit < totalPayouts,
        hasPrevPage: page > 1
      },
      payouts
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 5. Admin - Get Payout Details
const getPayoutDetails = async (req, res) => {
  try {
    const { payoutId } = req.params;

    if (!isValidObjectId(payoutId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payout ID"
      });
    }

    const payout = await Payout.findById(payoutId)
      .populate("seller", "name email")
      .populate("store", "name")
      .populate("orders", "orderNumber totalAmount paymentStatus createdAt");

    if (!payout) {
      return res.status(404).json({
        success: false,
        message: "Payout not found"
      });
    }

    return res.status(200).json({
      success: true,
      payout
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 6. Admin - Process Payout
const processPayout = async (req, res) => {
  try {
    const { status, transactionReference } = req.body;
    const { payoutId } = req.params;

    if (!isValidObjectId(payoutId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payout ID"
      });
    }

    if (!["processing", "paid", "failed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be processing, paid, or failed"
      });
    }

    if (
      status === "paid" &&
      (!transactionReference || !transactionReference.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Transaction reference is required when marking a payout as paid"
      });
    }

    const payout = await Payout.findById(payoutId);

    if (!payout) {
      return res.status(404).json({
        success: false,
        message: "Payout not found"
      });
    }

    if (!["pending", "processing"].includes(payout.status)) {
      return res.status(400).json({
        success: false,
        message: "This payout has already been completed or failed"
      });
    }

    // A pending payout can move to processing or failed.
    // A processing payout can move to paid or failed.
    if (payout.status === "pending" && status === "paid") {
      return res.status(400).json({
        success: false,
        message: "Move the payout to processing before marking it as paid"
      });
    }

    payout.status = status;

    if (status === "paid") {
      payout.transactionReference = transactionReference.trim();
      payout.processedAt = new Date();
    } else if (status === "failed") {
      payout.processedAt = null;
    }

    await payout.save();

    const updatedPayout = await Payout.findById(payout._id)
      .populate("seller", "name email")
      .populate("store", "name")
      .populate("orders", "orderNumber totalAmount");

    return res.status(200).json({
      success: true,
      message: "Payout updated successfully",
      payout: updatedPayout
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 7. Admin - Payout Statistics
const getPayoutStats = async (req, res) => {
  try {
    const stats = await Payout.aggregate([
      {
        $group: {
          _id: "$status",
          totalPayouts: { $sum: 1 },
          totalAmount: { $sum: "$netAmount" }
        }
      }
    ]);

    const payoutStats = {
      pending: { count: 0, amount: 0 },
      processing: { count: 0, amount: 0 },
      paid: { count: 0, amount: 0 },
      failed: { count: 0, amount: 0 }
    };

    stats.forEach((item) => {
      if (payoutStats[item._id]) {
        payoutStats[item._id] = {
          count: item.totalPayouts,
          amount: item.totalAmount
        };
      }
    });

    const totalPayouts = Object.values(payoutStats).reduce(
      (sum, item) => sum + item.count,
      0
    );

    const totalRequestedAmount = Object.values(payoutStats).reduce(
      (sum, item) => sum + item.amount,
      0
    );

    return res.status(200).json({
      success: true,
      payoutStats,
      totalPayouts,
      totalRequestedAmount
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getSellerEarnings,
  requestSellerPayout,
  getMyPayouts,
  getAllPayouts,
  getPayoutDetails,
  processPayout,
  getPayoutStats
};
