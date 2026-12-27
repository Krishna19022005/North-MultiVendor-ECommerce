
const mongoose = require("mongoose");

const contactInquirySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    subject: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      enum: [
        "general",
        "order",
        "payment",
        "shipping",
        "return",
        "refund",
        "product",
        "other"
      ],
      default: "general"
    },

    orderNumber: {
      type: String,
      default: ""
    },

    message: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: [
        "pending",
        "in-progress",
        "resolved",
        "closed"
      ],
      default: "pending"
    },

    adminReply: {
      type: String,
      default: ""
    },

    repliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    repliedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

contactInquirySchema.index({ email: 1, createdAt: -1 });
contactInquirySchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model(
  "ContactInquiry",
  contactInquirySchema
);
