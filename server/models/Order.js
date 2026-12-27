
const mongoose = require("mongoose");

// =====================================================
// ADDRESS SNAPSHOT
// =====================================================

const addressSnapshotSchema = new mongoose.Schema(
  {
    fullName: String,
    phone: String,
    addressLine1: String,
    addressLine2: String,
    landmark: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  },
  { _id: false }
);

// =====================================================
// ORDER ITEM
// =====================================================

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },

    name: {
      type: String,
      required: true
    },

    image: {
      type: String,
      default: ""
    },

    priceAtPurchase: {
      type: Number,
      required: true,
      min: 0
    },

    quantity: {
      type: Number,
      required: true,
      min: 1
    },

    selectedVariant: {
      type: Map,
      of: String,
      default: {}
    }
  },
  { _id: false }
);

// =====================================================
// SELLER ORDER
// =====================================================

const sellerOrderSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true
    },

    items: {
      type: [orderItemSchema],
      required: true
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0
    },

    shippingFee: {
      type: Number,
      default: 0,
      min: 0
    },

    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled"
      ],
      default: "pending"
    },

    trackingNumber: {
      type: String,
      default: ""
    },

    shippingProvider: {
      type: String,
      default: null
    },

    trackingUrl: {
      type: String,
      default: null
    },

    shippedAt: {
      type: Date,
      default: null
    },

    deliveredAt: {
      type: Date,
      default: null
    },

    estimatedDeliveryDate: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// =====================================================
// MAIN ORDER
// =====================================================

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    sellerOrders: {
      type: [sellerOrderSchema],
      required: true
    },

    shippingAddress: {
      type: addressSnapshotSchema,
      required: true
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0
    },

    shippingFee: {
      type: Number,
      default: 0,
      min: 0
    },

    discount: {
      type: Number,
      default: 0,
      min: 0
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },

    paymentMethod: {
      type: String,
      enum: ["cod", "razorpay"],
      required: true
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },

    paymentId: {
      type: String,
      default: ""
    },

    razorpayOrderId: {
      type: String,
      default: null
    },

    // =================================================
    // STOCK RESERVATION
    // =================================================

    stockReservationStatus: {
      type: String,
      enum: ["reserved", "committed", "released"],
      default: "reserved"
    },

    stockReservedAt: {
      type: Date,
      default: Date.now
    },

    stockReservationExpiresAt: {
      type: Date,
      default: null
    },

    stockReleasedAt: {
      type: Date,
      default: null
    },

    // =================================================
    // ORDER STATUS
    // =================================================

    orderStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled"
      ],
      default: "pending"
    },

    // =================================================
    // REFUNDS
    // =================================================

    razorpayRefundId: {
      type: String,
      default: null
    },

    refundStatus: {
      type: String,
      enum: ["pending", "processed", "failed"],
      default: null
    }
  },
  {
    timestamps: true
  }
);

// =====================================================
// INDEXES
// =====================================================

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ "sellerOrders.seller": 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ stockReservationStatus: 1, stockReservationExpiresAt: 1 });

module.exports = mongoose.model("Order", orderSchema);
