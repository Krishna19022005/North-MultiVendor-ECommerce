
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Address = require("../models/Address");
const User = require("../models/User");

// =====================================================
// CUSTOMER: CHECKOUT
// =====================================================

const checkout = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { addressId, paymentMethod = "cod" } = req.body;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required"
      });
    }

    if (!["cod", "razorpay"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method"
      });
    }

    let newOrder;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user._id
      })
        .session(session)
        .populate({
          path: "items.product",
          populate: {
            path: "store"
          }
        });

      if (!cart || cart.items.length === 0) {
        const error = new Error("Cart is empty");
        error.statusCode = 400;
        throw error;
      }

      const address = await Address.findOne({
        _id: addressId,
        user: req.user._id
      }).session(session);

      if (!address) {
        const error = new Error("Delivery address not found");
        error.statusCode = 404;
        throw error;
      }

      const sellerGroups = new Map();
      const stockUpdates = [];

      for (const item of cart.items) {
        const product = item.product;

        if (
          !product ||
          product.status !== "active" ||
          !product.store ||
          product.store.status !== "active"
        ) {
          const error = new Error(
            "A cart product is no longer available"
          );
          error.statusCode = 400;
          throw error;
        }

        if (product.stock < item.quantity) {
          const error = new Error(
            `Insufficient stock for ${product.name}`
          );
          error.statusCode = 400;
          throw error;
        }

        const sellerId = product.seller.toString();

        if (!sellerGroups.has(sellerId)) {
          sellerGroups.set(sellerId, {
            seller: product.seller,
            store: product.store._id,
            items: [],
            subtotal: 0
          });
        }

        const group = sellerGroups.get(sellerId);
        const itemTotal = product.price * item.quantity;

        group.items.push({
          product: product._id,
          name: product.name,
          image: product.images?.[0]?.url || "",
          priceAtPurchase: product.price,
          quantity: item.quantity,
          selectedVariant: {}
        });

        group.subtotal += itemTotal;

        stockUpdates.push({
          productId: product._id,
          quantity: item.quantity
        });
      }

      const sellerOrders = Array.from(
        sellerGroups.values()
      ).map(group => ({
        seller: group.seller,
        store: group.store,
        items: group.items,
        subtotal: group.subtotal,
        shippingFee: 0,
        status: "pending"
      }));

      const subtotal = sellerOrders.reduce(
        (total, sellerOrder) =>
          total + sellerOrder.subtotal,
        0
      );

      const shippingFeePerSeller = Number(
        process.env.SHIPPING_FEE || 80
      );

      const totalShippingFee =
        sellerOrders.length * shippingFeePerSeller;

      sellerOrders.forEach(sellerOrder => {
        sellerOrder.shippingFee = shippingFeePerSeller;
      });

      const discount = 0;

      const totalAmount =
        subtotal + totalShippingFee - discount;

      // Deduct product stock
      for (const update of stockUpdates) {
        const result = await Product.updateOne(
          {
            _id: update.productId,
            stock: { $gte: update.quantity }
          },
          {
            $inc: { stock: -update.quantity }
          },
          { session }
        );

        if (result.modifiedCount === 0) {
          const error = new Error(
            "Product stock changed. Please try again."
          );
          error.statusCode = 400;
          throw error;
        }
      }

      const orderNumber = `NTH-${Date.now()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

      const orders = await Order.create(
        [
          {
            orderNumber,
            user: req.user._id,
            sellerOrders,
            shippingAddress: {
              fullName: address.fullName,
              phone: address.phone,
              addressLine1: address.addressLine1,
              addressLine2: address.addressLine2,
              landmark: address.landmark,
              city: address.city,
              state: address.state,
              postalCode: address.postalCode,
              country: address.country
            },
            subtotal,
            shippingFee: totalShippingFee,
            discount,
            totalAmount,
            paymentMethod,
            paymentStatus: "pending",
            orderStatus: "pending"
          }
        ],
        { session }
      );

      newOrder = orders[0];

      cart.items = [];
      await cart.save({ session });
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: newOrder
    });

  } catch (error) {
    console.error("Checkout error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to place order"
    });

  } finally {
    await session.endSession();
  }
};


// =====================================================
// CUSTOMER: GET MY ORDERS
// =====================================================

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: orders.length,
      orders
    });

  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders"
    });
  }
};


// =====================================================
// CUSTOMER: GET SINGLE ORDER
// =====================================================

const getSingleOrder = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      user: req.user._id
    })
      .populate("sellerOrders.seller", "name")
      .populate("sellerOrders.store", "name slug logo");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    return res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Get single order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order"
    });
  }
};


// =====================================================
// CUSTOMER: CANCEL ORDER
// =====================================================

const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let cancelledOrder;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: req.params.orderId,
        user: req.user._id
      }).session(session);

      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      if (
        !["pending", "confirmed"].includes(order.orderStatus) ||
        order.paymentStatus === "paid"
      ) {
        const error = new Error(
          "This order cannot be cancelled"
        );
        error.statusCode = 400;
        throw error;
      }

      for (const sellerOrder of order.sellerOrders) {
        for (const item of sellerOrder.items) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
        }

        sellerOrder.status = "cancelled";
      }

      order.orderStatus = "cancelled";

      await order.save({ session });

      cancelledOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order: cancelledOrder
    });

  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to cancel order"
    });

  } finally {
    await session.endSession();
  }
};


// =====================================================
// SELLER: GET SELLER ORDERS
// =====================================================

const getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      "sellerOrders.seller": req.user._id
    })
      .populate("user", "name")
      .populate("sellerOrders.store", "name slug")
      .sort({ createdAt: -1 });

    const sellerOrders = orders.map(order => {
      const orderData = order.toObject();

      orderData.sellerOrders = orderData.sellerOrders.filter(
        sellerOrder =>
          sellerOrder.seller.toString() ===
          req.user._id.toString()
      );

      return orderData;
    });

    return res.status(200).json({
      success: true,
      total: sellerOrders.length,
      orders: sellerOrders
    });

  } catch (error) {
    console.error("Get seller orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch seller orders"
    });
  }
};


// =====================================================
// SELLER: GET SELLER ORDER DETAILS
// =====================================================

const getSellerOrderDetails = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      "sellerOrders.seller": req.user._id
    })
      .populate("user", "name")
      .populate("sellerOrders.store", "name slug");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    const sellerOrder = order.sellerOrders.find(
      item =>
        item.seller.toString() === req.user._id.toString()
    );

    return res.status(200).json({
      success: true,
      orderNumber: order.orderNumber,
      customer: order.user,
      shippingAddress: order.shippingAddress,
      sellerOrder
    });

  } catch (error) {
    console.error("Get seller order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch seller order"
    });
  }
};


// =====================================================
// SELLER: UPDATE SELLER ORDER STATUS
// =====================================================

const updateSellerOrderStatus = async (req, res) => {
  try {
    const { status, trackingNumber } = req.body;

    const allowedStatuses = [
      "processing",
      "shipped",
      "delivered"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      "sellerOrders.seller": req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (
      ["cancelled", "delivered"].includes(order.orderStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be updated"
      });
    }

    const sellerOrder = order.sellerOrders.find(
      item =>
        item.seller.toString() === req.user._id.toString()
    );

    if (
      !sellerOrder ||
      ["cancelled", "delivered"].includes(sellerOrder.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "This seller order can no longer be updated"
      });
    }

    const statusOrder = {
      pending: 0,
      confirmed: 1,
      processing: 2,
      shipped: 3,
      delivered: 4
    };

    if (
      statusOrder[status] < statusOrder[sellerOrder.status]
    ) {
      return res.status(400).json({
        success: false,
        message: "Order status cannot move backwards"
      });
    }

    const now = new Date();

    sellerOrder.status = status;

    if (trackingNumber !== undefined) {
      sellerOrder.trackingNumber = trackingNumber;
    }

    if (status === "shipped" && !sellerOrder.shippedAt) {
      sellerOrder.shippedAt = now;
    }

    if (status === "delivered" && !sellerOrder.deliveredAt) {
      sellerOrder.deliveredAt = now;
    }

    const statuses = order.sellerOrders.map(
      item => item.status
    );

    if (
      statuses.every(status =>
        ["delivered", "cancelled"].includes(status)
      )
    ) {
      order.orderStatus = statuses.includes("delivered")
        ? "delivered"
        : "cancelled";
    } else if (statuses.includes("shipped")) {
      order.orderStatus = "shipped";
    } else if (statuses.includes("processing")) {
      order.orderStatus = "processing";
    } else if (statuses.includes("confirmed")) {
      order.orderStatus = "confirmed";
    } else {
      order.orderStatus = "pending";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Seller order status updated",
      sellerOrder,
      orderStatus: order.orderStatus
    });

  } catch (error) {
    console.error("Update seller order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update seller order status"
    });
  }
};


// =====================================================
// ADMIN: GET ALL ORDERS
// =====================================================

const getAllOrders = async (req, res) => {
  try {
    const {
      search = "",
      orderStatus = "",
      paymentStatus = "",
      paymentMethod = "",
      sellerId = "",
      from = "",
      to = "",
      page = 1,
      limit = 10
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(
      100,
      Math.max(1, Number(limit) || 10)
    );

    const filter = {};

    // Search by order number or customer name/email
    if (search.trim()) {
      const term = search.trim();

      const matchingUsers = await User.find({
        $or: [
          { name: { $regex: term, $options: "i" } },
          { email: { $regex: term, $options: "i" } }
        ]
      }).select("_id");

      filter.$or = [
        { orderNumber: { $regex: term, $options: "i" } },
        {
          user: {
            $in: matchingUsers.map(user => user._id)
          }
        }
      ];
    }

    const allowedOrderStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled"
    ];

    if (orderStatus) {
      if (!allowedOrderStatuses.includes(orderStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status"
        });
      }

      filter.orderStatus = orderStatus;
    }

    const allowedPaymentStatuses = [
      "pending",
      "paid",
      "failed",
      "refunded"
    ];

    if (paymentStatus) {
      if (!allowedPaymentStatuses.includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status"
        });
      }

      filter.paymentStatus = paymentStatus;
    }

    if (paymentMethod) {
      if (!["cod", "razorpay"].includes(paymentMethod)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment method"
        });
      }

      filter.paymentMethod = paymentMethod;
    }

    if (sellerId) {
      if (!mongoose.isValidObjectId(sellerId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid seller ID"
        });
      }

      filter["sellerOrders.seller"] = sellerId;
    }

    // Date filtering
    if (from || to) {
      filter.createdAt = {};

      if (from) {
        const fromDate = new Date(from);

        if (Number.isNaN(fromDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date"
          });
        }

        filter.createdAt.$gte = fromDate;
      }

      if (to) {
        const toDate = new Date(to);

        if (Number.isNaN(toDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date"
          });
        }

        toDate.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = toDate;
      }
    }

    if (
      filter.createdAt?.$gte &&
      filter.createdAt?.$lte &&
      filter.createdAt.$gte > filter.createdAt.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be after end date"
      });
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("user", "name email")
        .populate("sellerOrders.seller", "name email")
        .populate("sellerOrders.store", "name slug logo")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage),

      Order.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      limit: perPage,
      pages: Math.ceil(total / perPage),
      orders
    });

  } catch (error) {
    console.error("Admin get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch all orders"
    });
  }
};


// =====================================================
// ADMIN: GET ORDER DETAILS
// =====================================================

const getAdminOrderDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findById(orderId)
      .populate("user", "name email")
      .populate("sellerOrders.seller", "name email")
      .populate("sellerOrders.store", "name slug logo");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    return res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Admin order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order details"
    });
  }
};


// =====================================================
// ADMIN: ORDER STATISTICS
// =====================================================

const getAdminOrderStats = async (req, res) => {
  try {
    const [result] = await Order.aggregate([
      {
        $group: {
          _id: null,

          totalOrders: { $sum: 1 },

          totalRevenue: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "paid"] },
                "$totalAmount",
                0
              ]
            }
          },

          pendingPayments: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "pending"] },
                1,
                0
              ]
            }
          },

          paidOrders: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "paid"] },
                1,
                0
              ]
            }
          },

          failedPayments: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "failed"] },
                1,
                0
              ]
            }
          },

          refundedOrders: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "refunded"] },
                1,
                0
              ]
            }
          },

          pendingOrders: {
            $sum: {
              $cond: [
                { $eq: ["$orderStatus", "pending"] },
                1,
                0
              ]
            }
          },

          confirmedOrders: {
            $sum: {
              $cond: [
                { $eq: ["$orderStatus", "confirmed"] },
                1,
                0
              ]
            }
          },

          processingOrders: {
            $sum: {
              $cond: [
                { $eq: ["$orderStatus", "processing"] },
                1,
                0
              ]
            }
          },

          shippedOrders: {
            $sum: {
              $cond: [
                { $eq: ["$orderStatus", "shipped"] },
                1,
                0
              ]
            }
          },

          deliveredOrders: {
            $sum: {
              $cond: [
                { $eq: ["$orderStatus", "delivered"] },
                1,
                0
              ]
            }
          },

          cancelledOrders: {
            $sum: {
              $cond: [
                { $eq: ["$orderStatus", "cancelled"] },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $project: {
          _id: 0
        }
      }
    ]);

    const stats = result || {
      totalOrders: 0,
      totalRevenue: 0,
      pendingPayments: 0,
      paidOrders: 0,
      failedPayments: 0,
      refundedOrders: 0,
      pendingOrders: 0,
      confirmedOrders: 0,
      processingOrders: 0,
      shippedOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0
    };

    return res.status(200).json({
      success: true,
      stats
    });

  } catch (error) {
    console.error("Admin order stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order statistics"
    });
  }
};


// =====================================================
// ADMIN: UPDATE ORDER STATUS
// =====================================================

const updateAdminOrderStatus = async (req, res) => {
  let session;

  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const allowedStatuses = [
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    session = await mongoose.startSession();

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      if (order.orderStatus === "cancelled") {
        const error = new Error(
          "Cancelled order cannot be updated"
        );
        error.statusCode = 400;
        throw error;
      }

      if (
        order.orderStatus === "delivered" &&
        status !== "delivered"
      ) {
        const error = new Error(
          "Delivered order status cannot be changed"
        );
        error.statusCode = 400;
        throw error;
      }

      if (
        status === "cancelled" &&
        order.paymentStatus === "paid"
      ) {
        const error = new Error(
          "Paid order requires a refund before cancellation"
        );
        error.statusCode = 400;
        throw error;
      }

      const now = new Date();

      if (status === "cancelled") {
        // Restore stock for cancelled orders
        for (const sellerOrder of order.sellerOrders) {
          for (const item of sellerOrder.items) {
            await Product.updateOne(
              { _id: item.product },
              { $inc: { stock: item.quantity } },
              { session }
            );
          }

          sellerOrder.status = "cancelled";
        }
      } else {
        for (const sellerOrder of order.sellerOrders) {
          sellerOrder.status = status;

          if (status === "shipped" && !sellerOrder.shippedAt) {
            sellerOrder.shippedAt = now;
          }

          if (status === "delivered" && !sellerOrder.deliveredAt) {
            sellerOrder.deliveredAt = now;
          }
        }
      }

      order.orderStatus = status;

      await order.save({ session });

      updatedOrder = order;
    });

    const populatedOrder = await Order.findById(updatedOrder._id)
      .populate("user", "name email")
      .populate("sellerOrders.seller", "name email")
      .populate("sellerOrders.store", "name slug logo");

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order: populatedOrder
    });

  } catch (error) {
    console.error("Admin update order status error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update order status"
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  checkout,
  getMyOrders,
  getSingleOrder,
  cancelOrder,

  getSellerOrders,
  getSellerOrderDetails,
  updateSellerOrderStatus,

  getAllOrders,
  getAdminOrderDetails,
  updateAdminOrderStatus,
  getAdminOrderStats
};
