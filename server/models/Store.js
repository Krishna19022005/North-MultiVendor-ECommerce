
const mongoose = require("mongoose");

const storeSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    logo: {
      type: String,
      default: ""
    },

    banner: {
      type: String,
      default: ""
    },

    contactEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["active", "suspended", "inactive"],
      default: "active"
    },
    logoPublicId: {
      type: String,
      default: null
    },

    bannerPublicId: {
      type: String,
      default: null
    },
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Store", storeSchema);
