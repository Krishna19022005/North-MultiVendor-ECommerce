
const Order = require("../models/Order");

const getShippingFee = () => {
  return Number(process.env.SHIPPING_FEE || 80);
};


// 1. Get Shipping Charges
const getShippingCharges = async (req, res) => {
  try {
    const shippingFee = getShippingFee();

    res.status(200).json({
      success: true,
      shippingFee,
      currency: "INR",
      message: "Shipping charge is calculated per seller"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Seller Creates Shipment
const createShipment = async (req, res) => {
  try {
    const {
      trackingNumber,
      shippingProvider,
      trackingUrl,
      estimatedDeliveryDate
    } = req.body;

    if (!trackingNumber || !shippingProvider) {
      return res.status(400).json({
        success: false,
        message: "Tracking number and shipping provider are required"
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

    const sellerOrder = order.sellerOrders.find(
      item => item.seller.toString() === req.user._id.toString()
    );

    if (!sellerOrder) {
      return res.status(404).json({
        success: false,
        message: "Seller order not found"
      });
    }

    if (!["confirmed", "processing"].includes(sellerOrder.status)) {
      return res.status(400).json({
        success: false,
        message: "Only confirmed or processing orders can be shipped"
      });
    }

    if (order.paymentMethod === "razorpay" && order.paymentStatus !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment must be completed before shipping"
      });
    }

    if (order.orderStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled orders cannot be shipped"
      });
    }

    sellerOrder.trackingNumber = trackingNumber.trim();
    sellerOrder.shippingProvider = shippingProvider.trim();
    sellerOrder.trackingUrl = trackingUrl || null;
    sellerOrder.estimatedDeliveryDate = estimatedDeliveryDate
      ? new Date(estimatedDeliveryDate)
      : null;

    sellerOrder.shippedAt = new Date();
    sellerOrder.status = "shipped";

    const allShipped = order.sellerOrders.every(
      item => ["shipped", "delivered"].includes(item.status)
    );

    if (allShipped) {
      order.orderStatus = "shipped";
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: "Shipment created successfully",
      shipment: {
        orderNumber: order.orderNumber,
        trackingNumber: sellerOrder.trackingNumber,
        shippingProvider: sellerOrder.shippingProvider,
        trackingUrl: sellerOrder.trackingUrl,
        status: sellerOrder.status,
        shippedAt: sellerOrder.shippedAt,
        estimatedDeliveryDate: sellerOrder.estimatedDeliveryDate
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Customer Tracks Order
const trackOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      user: req.user._id
    }).select("orderNumber orderStatus sellerOrders");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    const shipments = order.sellerOrders.map(item => ({
      seller: item.seller,
      store: item.store,
      status: item.status,
      trackingNumber: item.trackingNumber,
      shippingProvider: item.shippingProvider,
      trackingUrl: item.trackingUrl,
      shippedAt: item.shippedAt,
      deliveredAt: item.deliveredAt,
      estimatedDeliveryDate: item.estimatedDeliveryDate
    }));

    res.status(200).json({
      success: true,
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      shipments
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 4. Admin Gets All Shipments
const getAllShipments = async (req, res) => {
  try {
    const orders = await Order.find({
      "sellerOrders.trackingNumber": { $ne: null }
    })
      .populate("user", "name email")
      .populate("sellerOrders.seller", "name email")
      .populate("sellerOrders.store", "name")
      .sort({ updatedAt: -1 });

    const shipments = [];

    orders.forEach(order => {
      order.sellerOrders.forEach(sellerOrder => {
        if (sellerOrder.trackingNumber) {
          shipments.push({
            orderId: order._id,
            orderNumber: order.orderNumber,
            customer: order.user,
            seller: sellerOrder.seller,
            store: sellerOrder.store,
            trackingNumber: sellerOrder.trackingNumber,
            shippingProvider: sellerOrder.shippingProvider,
            trackingUrl: sellerOrder.trackingUrl,
            status: sellerOrder.status,
            shippedAt: sellerOrder.shippedAt,
            deliveredAt: sellerOrder.deliveredAt
          });
        }
      });
    });

    res.status(200).json({
      success: true,
      totalShipments: shipments.length,
      shipments
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 5. Admin Updates Shipment Status
const updateShipmentStatus = async (req, res) => {
  try {
    const { sellerId, status } = req.body;

    if (!sellerId || !["shipped", "delivered"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Seller ID and a valid shipment status are required"
      });
    }

    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    const sellerOrder = order.sellerOrders.find(
      item => item.seller.toString() === sellerId
    );

    if (!sellerOrder) {
      return res.status(404).json({
        success: false,
        message: "Seller order not found"
      });
    }

    if (!sellerOrder.trackingNumber) {
      return res.status(400).json({
        success: false,
        message: "Shipment has not been created yet"
      });
    }

    if (status === "shipped") {
      if (sellerOrder.status !== "processing") {
        return res.status(400).json({
          success: false,
          message: "Only processing orders can be marked as shipped"
        });
      }

      sellerOrder.shippedAt = new Date();
    }

    if (status === "delivered") {
      if (sellerOrder.status !== "shipped") {
        return res.status(400).json({
          success: false,
          message: "Only shipped orders can be marked as delivered"
        });
      }

      sellerOrder.deliveredAt = new Date();
    }

    sellerOrder.status = status;

    const allDelivered = order.sellerOrders.every(
      item => item.status === "delivered"
    );

    const allShipped = order.sellerOrders.every(
      item => ["shipped", "delivered"].includes(item.status)
    );

    if (allDelivered) {
      order.orderStatus = "delivered";
    } else if (allShipped) {
      order.orderStatus = "shipped";
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: "Shipment status updated successfully",
      orderStatus: order.orderStatus,
      shipmentStatus: sellerOrder.status
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getShippingCharges,
  createShipment,
  trackOrder,
  getAllShipments,
  updateShipmentStatus
};
