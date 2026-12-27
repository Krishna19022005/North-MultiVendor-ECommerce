
const Product = require("../models/Product");
const Order = require("../models/Order");
const Store = require("../models/Store");

// 1. Dashboard Overview
const getSellerDashboardOverview = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const store = await Store.findOne({ seller: sellerId });

    const totalProducts = await Product.countDocuments({
      seller: sellerId
    });

    const activeProducts = await Product.countDocuments({
      seller: sellerId,
      status: "active"
    });

    const orderStats = await Order.aggregate([
      {
        $unwind: "$sellerOrders"
      },
      {
        $match: {
          "sellerOrders.seller": sellerId
        }
      },
      {
        $group: {
          _id: null,

          totalOrders: { $sum: 1 },

          pendingOrders: {
            $sum: {
              $cond: [
                { $eq: ["$sellerOrders.status", "pending"] },
                1,
                0
              ]
            }
          },

          processingOrders: {
            $sum: {
              $cond: [
                { $eq: ["$sellerOrders.status", "processing"] },
                1,
                0
              ]
            }
          },

          shippedOrders: {
            $sum: {
              $cond: [
                { $eq: ["$sellerOrders.status", "shipped"] },
                1,
                0
              ]
            }
          },

          deliveredOrders: {
            $sum: {
              $cond: [
                { $eq: ["$sellerOrders.status", "delivered"] },
                1,
                0
              ]
            }
          },

          paidRevenue: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "paid"] },
                "$sellerOrders.subtotal",
                0
              ]
            }
          }
        }
      }
    ]);

    const stats = orderStats[0] || {
      totalOrders: 0,
      pendingOrders: 0,
      processingOrders: 0,
      shippedOrders: 0,
      deliveredOrders: 0,
      paidRevenue: 0
    };

    res.status(200).json({
      success: true,
      dashboard: {
        store,
        totalProducts,
        activeProducts,
        totalOrders: stats.totalOrders,
        pendingOrders: stats.pendingOrders,
        processingOrders: stats.processingOrders,
        shippedOrders: stats.shippedOrders,
        deliveredOrders: stats.deliveredOrders,
        paidRevenue: stats.paidRevenue
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Sales Chart - Last 7 Days
const getSellerSalesChart = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - 6);

    const sales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          paymentStatus: "paid"
        }
      },
      {
        $unwind: "$sellerOrders"
      },
      {
        $match: {
          "sellerOrders.seller": sellerId
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "UTC"
            }
          },
          revenue: {
            $sum: "$sellerOrders.subtotal"
          },
          orders: {
            $sum: 1
          }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const salesMap = {};

    sales.forEach(item => {
      salesMap[item._id] = item;
    });

    const chartData = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setUTCDate(startDate.getUTCDate() + i);

      const dateKey = date.toISOString().split("T")[0];

      chartData.push({
        date: dateKey,
        revenue: salesMap[dateKey]?.revenue || 0,
        orders: salesMap[dateKey]?.orders || 0
      });
    }

    res.status(200).json({
      success: true,
      chartData
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Recent Seller Orders
const getSellerRecentOrders = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const orders = await Order.aggregate([
      {
        $unwind: "$sellerOrders"
      },
      {
        $match: {
          "sellerOrders.seller": sellerId
        }
      },
      {
        $project: {
          orderNumber: 1,
          createdAt: 1,
          paymentMethod: 1,
          paymentStatus: 1,
          orderStatus: 1,

          sellerOrder: "$sellerOrders"
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $limit: 5
      }
    ]);

    res.status(200).json({
      success: true,
      totalOrders: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 4. Top Selling Products
const getSellerTopProducts = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const products = await Order.aggregate([
      {
        $unwind: "$sellerOrders"
      },
      {
        $match: {
          "sellerOrders.seller": sellerId,
          paymentStatus: "paid"
        }
      },
      {
        $unwind: "$sellerOrders.items"
      },
      {
        $group: {
          _id: "$sellerOrders.items.product",

          name: {
            $first: "$sellerOrders.items.name"
          },

          image: {
            $first: "$sellerOrders.items.image"
          },

          totalSold: {
            $sum: "$sellerOrders.items.quantity"
          },

          revenue: {
            $sum: {
              $multiply: [
                "$sellerOrders.items.priceAtPurchase",
                "$sellerOrders.items.quantity"
              ]
            }
          }
        }
      },
      {
        $sort: { totalSold: -1 }
      },
      {
        $limit: 5
      }
    ]);

    res.status(200).json({
      success: true,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 5. Low Stock Products
const getSellerLowStockProducts = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const products = await Product.find({
      seller: sellerId,
      stock: { $lte: 5 },
      status: { $ne: "archived" }
    })
      .select("name price stock images status")
      .sort({ stock: 1 });

    res.status(200).json({
      success: true,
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


// 6. Order Status Statistics
const getSellerOrderStats = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const stats = await Order.aggregate([
      {
        $unwind: "$sellerOrders"
      },
      {
        $match: {
          "sellerOrders.seller": sellerId
        }
      },
      {
        $group: {
          _id: "$sellerOrders.status",
          count: { $sum: 1 }
        }
      }
    ]);

    const orderStats = {
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0
    };

    stats.forEach(item => {
      orderStats[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      orderStats
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getSellerDashboardOverview,
  getSellerSalesChart,
  getSellerRecentOrders,
  getSellerTopProducts,
  getSellerLowStockProducts,
  getSellerOrderStats
};
