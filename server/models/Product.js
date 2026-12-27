const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    compareAtPrice: {
      type: Number,
      min: 0,
      default: null
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },

    brand: {
      type: String,
      trim: true,
      default: ""
    },

    images: [
      {
        url: {
          type: String,
          required: true
        },
        publicId: {
          type: String,
          default: ""
        },
        alt: {
          type: String,
          default: ""
        }
      }
    ],

    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },

    specifications: {
      type: Map,
      of: String,
      default: {}
    },

    status: {
      type: String,
      enum: ["draft", "active", "archived"],
      default: "draft"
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
    isFeatured: {
      type: Boolean,
      default: false
    },
  },
  {
    timestamps: true
  }
);

productSchema.index(
  { store: 1, slug: 1 },
  { unique: true }
);

module.exports = mongoose.model("Product", productSchema);
