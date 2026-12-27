
const mongoose = require("mongoose");

const payoutSchema = new mongoose.Schema(
  {
    payoutNumber: {
      type: String,
      required: true,
      unique: true
    },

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

    orders: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order"
      }
    ],

    grossAmount: {
      type: Number,
      required: true
    },

    commissionAmount: {
      type: Number,
      required: true
    },

    netAmount: {
      type: Number,
      required: true
    },

    status: {
      type: String,
      enum: ["pending", "processing", "paid", "failed"],
      default: "pending"
    },

    paymentMethod: {
      type: String,
      default: "bank_transfer"
    },

    transactionReference: {
      type: String,
      default: null
    },

    processedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Payout", payoutSchema);
