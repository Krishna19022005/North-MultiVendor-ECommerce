
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const SellerApplication = require("../models/SellerApplication");

// 1. Admin Dashboard Overview
const getAdminDashboardOverview = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const totalCustomers = await User.countDocuments({
      roles: "customer",
      $nor: [
        { roles: "seller" },
        { roles: "superadmin" }
      ]
    });

    const totalSellers = await User.countDocuments({
      roles: "seller"
    });

    const totalProducts = await Product.countDocuments();

    const activeProducts = await Product.countDocuments({
      status: "active"
    });

    const totalOrders = await Order.countDocuments();

    const pendingApplications = await SellerApplication.countDocuments({
      status: "pending"
    });

    const revenueResult = await Order.aggregate([
      {
        $match: {
          paymentStatus: "paid"
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$totalAmount"
          }
        }
      }
    ]);

    const totalRevenue = revenueResult.length
      ? revenueResult[0].totalRevenue
      : 0;

    res.status(200).json({
      success: true,
      overview: {
        totalUsers,
        totalCustomers,
        totalSellers,
        totalProducts,
        activeProducts,
        totalOrders,
        pendingApplications,
        totalRevenue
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
const getAdminSalesChart = async (req, res) => {
  try {
    const startDate = new Date();

    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - 6);

    const sales = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startDate
          },
          paymentStatus: "paid"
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
            $sum: "$totalAmount"
          },
          orders: {
            $sum: 1
          }
        }
      },
      {
        $sort: {
          _id: 1
        }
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


// 3. Recent Orders
const getAdminRecentOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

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
const getAdminTopProducts = async (req, res) => {
  try {
    const products = await Order.aggregate([
      {
        $match: {
          paymentStatus: "paid"
        }
      },
      {
        $unwind: "$sellerOrders"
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
        $sort: {
          totalSold: -1
        }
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


// 5. Recent Registered Users
const getAdminRecentUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("name email roles isActive createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      totalUsers: users.length,
      users
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 6. Seller Application Statistics
const getAdminSellerStats = async (req, res) => {
  try {
    const stats = await SellerApplication.aggregate([
      {
        $group: {
          _id: "$status",
          count: {
            $sum: 1
          }
        }
      }
    ]);

    const sellerStats = {
      pending: 0,
      approved: 0,
      rejected: 0
    };

    stats.forEach(item => {
      sellerStats[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      sellerStats
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getAdminDashboardOverview,
  getAdminSalesChart,
  getAdminRecentOrders,
  getAdminTopProducts,
  getAdminRecentUsers,
  getAdminSellerStats
};
