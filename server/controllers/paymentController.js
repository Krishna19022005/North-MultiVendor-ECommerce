
const crypto = require("crypto");
const Order = require("../models/Order");
const razorpay = require("../config/razorpay");

// =====================================================
// CREATE RAZORPAY ORDER
// =====================================================

const createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required"
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.paymentMethod !== "razorpay") {
      return res.status(400).json({
        success: false,
        message: "This order is not an online payment order"
      });
    }

    if (
      order.paymentStatus !== "pending" ||
      order.orderStatus === "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: "Order is not eligible for payment"
      });
    }

    if (order.razorpayOrderId) {
      return res.status(200).json({
        success: true,
        message: "Payment order already exists",
        keyId: process.env.RAZORPAY_KEY_ID,
        razorpayOrderId: order.razorpayOrderId,
        amount: Math.round(order.totalAmount * 100),
        currency: "INR"
      });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(order.totalAmount * 100),
      currency: "INR",
      receipt: order.orderNumber,
      notes: {
        orderId: order._id.toString()
      }
    });

    order.razorpayOrderId = razorpayOrder.id;

    await order.save();

    return res.status(201).json({
      success: true,
      message: "Razorpay order created successfully",
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency
    });

  } catch (error) {
    console.error("Create Razorpay order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create Razorpay order"
    });
  }
};

// =====================================================
// VERIFY PAYMENT
// =====================================================

const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are required"
      });
    }

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    const body =
      order.razorpayOrderId + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const signatureBuffer = Buffer.from(
      razorpay_signature,
      "hex"
    );

    const expectedBuffer = Buffer.from(
      expectedSignature,
      "hex"
    );

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(
        signatureBuffer,
        expectedBuffer
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature"
      });
    }

    if (
      order.paymentStatus === "paid" &&
      order.paymentId === razorpay_payment_id
    ) {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
        order
      });
    }

    if (
      order.paymentStatus !== "pending" ||
      order.orderStatus === "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: "Order is not eligible for payment"
      });
    }

    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== order.razorpayOrderId ||
      payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR" ||
      payment.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not successfully captured"
      });
    }

    order.paymentId = razorpay_payment_id;
    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";

    order.sellerOrders.forEach(sellerOrder => {
      if (sellerOrder.status === "pending") {
        sellerOrder.status = "confirmed";
      }
    });

    if (order.stockReservationStatus === "reserved") {
      order.stockReservationStatus = "committed";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      order
    });

  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed"
    });
  }
};

// =====================================================
// PAYMENT WEBHOOK
// =====================================================

const handlePaymentWebhook = async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];

    if (!signature || !req.rawBody) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook request"
      });
    }

    const expectedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_WEBHOOK_SECRET
      )
      .update(req.rawBody)
      .digest("hex");

    const receivedBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(
      expectedSignature,
      "hex"
    );

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(
        receivedBuffer,
        expectedBuffer
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature"
      });
    }

    const event = req.body.event;

    if (event === "payment.captured") {
      const payment = req.body.payload.payment.entity;

      const order = await Order.findOne({
        razorpayOrderId: payment.order_id
      });

      if (order && order.orderStatus !== "cancelled") {
        if (
          payment.amount !== Math.round(order.totalAmount * 100) ||
          payment.currency !== "INR"
        ) {
          return res.status(400).json({
            success: false,
            message: "Payment amount mismatch"
          });
        }

        if (order.paymentStatus === "pending") {
          order.paymentId = payment.id;
          order.paymentStatus = "paid";
          order.orderStatus = "confirmed";

          order.sellerOrders.forEach(sellerOrder => {
            if (sellerOrder.status === "pending") {
              sellerOrder.status = "confirmed";
            }
          });

          if (order.stockReservationStatus === "reserved") {
            order.stockReservationStatus = "committed";
          }

          await order.save();
        }
      }
    }

    if (event === "payment.failed") {
      const payment = req.body.payload.payment.entity;

      const order = await Order.findOne({
        razorpayOrderId: payment.order_id
      });

      if (order && order.paymentStatus === "pending") {
        order.paymentStatus = "failed";
        await order.save();
      }
    }

    if (event === "refund.processed") {
      const refund = req.body.payload.refund.entity;

      const order = await Order.findOne({
        paymentId: refund.payment_id
      });

      if (order) {
        order.paymentStatus = "refunded";
        order.refundStatus = "processed";
        order.razorpayRefundId = refund.id;

        await order.save();
      }
    }

    if (event === "refund.failed") {
      const refund = req.body.payload.refund.entity;

      const order = await Order.findOne({
        paymentId: refund.payment_id
      });

      if (order) {
        order.refundStatus = "failed";
        await order.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Webhook processed"
    });

  } catch (error) {
    console.error("Payment webhook error:", error);

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed"
    });
  }
};

// =====================================================
// GET PAYMENT DETAILS
// =====================================================

const getPaymentDetails = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    const isAdmin = req.user.roles.includes("superadmin");

    if (
      !isAdmin &&
      order.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    return res.status(200).json({
      success: true,
      payment: {
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        paymentId: order.paymentId,
        razorpayOrderId: order.razorpayOrderId,
        refundStatus: order.refundStatus,
        razorpayRefundId: order.razorpayRefundId
      }
    });

  } catch (error) {
    console.error("Get payment details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment details"
    });
  }
};

// =====================================================
// UPDATE COD PAYMENT
// =====================================================

const updateCODPayment = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.paymentMethod !== "cod") {
      return res.status(400).json({
        success: false,
        message: "This is not a COD order"
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        success: true,
        message: "COD payment already received",
        order
      });
    }

    if (order.orderStatus !== "delivered") {
      return res.status(400).json({
        success: false,
        message: "Order must be delivered before payment confirmation"
      });
    }

    if (order.paymentStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "COD payment cannot be updated"
      });
    }

    order.paymentStatus = "paid";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "COD payment received successfully",
      order
    });

  } catch (error) {
    console.error("Update COD payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update COD payment"
    });
  }
};

// =====================================================
// INITIATE REFUND
// =====================================================

const initiateRefund = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.paymentMethod !== "razorpay") {
      return res.status(400).json({
        success: false,
        message: "Only Razorpay payments can be refunded through this API"
      });
    }

    if (order.paymentStatus === "refunded") {
      return res.status(400).json({
        success: false,
        message: "Order is already refunded"
      });
    }

    if (order.paymentStatus !== "paid" || !order.paymentId) {
      return res.status(400).json({
        success: false,
        message: "Only paid orders can be refunded"
      });
    }

    if (order.refundStatus === "pending") {
      return res.status(400).json({
        success: false,
        message: "Refund is already in progress"
      });
    }

    const refund = await razorpay.payments.refund(
      order.paymentId,
      {
        amount: Math.round(order.totalAmount * 100),
        notes: {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber
        }
      }
    );

    order.razorpayRefundId = refund.id;

    order.refundStatus =
      refund.status === "processed"
        ? "processed"
        : "pending";

    if (refund.status === "processed") {
      order.paymentStatus = "refunded";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Refund initiated successfully",
      refund: {
        refundId: refund.id,
        amount: refund.amount,
        status: refund.status
      }
    });

  } catch (error) {
    console.error("Initiate refund error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to initiate refund"
    });
  }
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  createRazorpayOrder,
  verifyPayment,
  handlePaymentWebhook,
  getPaymentDetails,
  updateCODPayment,
  initiateRefund
};
