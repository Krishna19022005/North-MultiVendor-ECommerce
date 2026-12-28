
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Store = require("../models/Store");
const Category = require("../models/Category");


const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      compareAtPrice,
      category,
      brand,
      images,
      stock,
      specifications,
      status,
      isFeatured
    } = req.body;

    if (
      !name ||
      !description ||
      price === undefined ||
      !category ||
      stock === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    if (
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price or stock"
      });
    }

    if (
      compareAtPrice !== undefined &&
      compareAtPrice !== null &&
      (
        !Number.isFinite(Number(compareAtPrice)) ||
        Number(compareAtPrice) < Number(price)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Compare-at price must be greater than or equal to selling price"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
    }

    if (status && !["draft", "active"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product status"
      });
    }

    const store = await Store.findOne({
      seller: req.user._id,
      status: "active"
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Active store not found"
      });
    }

    const categoryExists = await Category.findOne({
      _id: category,
      isActive: true
    });

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found or inactive"
      });
    }

    if (images !== undefined && !Array.isArray(images)) {
      return res.status(400).json({
        success: false,
        message: "Images must be an array"
      });
    }

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const existingProduct = await Product.findOne({
      store: store._id,
      slug
    });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "A product with this name already exists in your store"
      });
    }

    const product = await Product.create({
      name,
      slug,
      description,
      price: Number(price),
      compareAtPrice:
        compareAtPrice === undefined || compareAtPrice === null
          ? null
          : Number(compareAtPrice),
      category,
      brand,
      images,
      stock: Number(stock),
      specifications,
      status: status || "draft",
      isFeatured: isFeatured === true,
      seller: req.user._id,
      store: store._id
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Product slug already exists in your store"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create product"
    });
  }
};


const getMyProducts = async (req, res) => {
  try {
    const {
      status,
      search,
      page = 1,
      limit = 10
    } = req.query;

    const filter = {
      seller: req.user._id
    };

    if (status) {
      if (!["draft", "active", "archived"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product status"
        });
      }

      filter.status = status;
    }

    if (search) {
      filter.name = {
        $regex: search,
        $options: "i"
      };
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 10));

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber);

    const total = await Product.countDocuments(filter);

    return res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      products
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
};


const getSingleProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findOne({
      _id: productId,
      seller: req.user._id
    }).populate("category", "name slug");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    return res.status(200).json({
      success: true,
      product
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product"
    });
  }
};


const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findOne({
      _id: productId,
      seller: req.user._id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    const {
      name,
      description,
      price,
      compareAtPrice,
      category,
      brand,
      images,
      stock,
      specifications,
      status,
      isFeatured
    } = req.body;

    if (
      name !== undefined &&
      (!name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Product name cannot be empty"
      });
    }
    

    if (
      price !== undefined &&
      (!Number.isFinite(Number(price)) || Number(price) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price"
      });
    }

    if (
      stock !== undefined &&
      (!Number.isInteger(Number(stock)) || Number(stock) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock"
      });
    }

    if (
      category !== undefined &&
      !mongoose.Types.ObjectId.isValid(category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
    }

    if (
      category !== undefined &&
      !(await Category.exists({ _id: category, isActive: true }))
    ) {
      return res.status(404).json({
        success: false,
        message: "Category not found or inactive"
      });
    }

    if (
      compareAtPrice !== undefined &&
      compareAtPrice !== null &&
      (
        !Number.isFinite(Number(compareAtPrice)) ||
        Number(compareAtPrice) < (price !== undefined ? Number(price) : product.price)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Compare-at price must be greater than or equal to selling price"
      });
    }

    if (images !== undefined && !Array.isArray(images)) {
      return res.status(400).json({
        success: false,
        message: "Images must be an array"
      });
    }

    if (
      status !== undefined &&
      !["draft", "active", "archived"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product status"
      });
    }

    if (name !== undefined) {
      const slug = name.trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const existingProduct = await Product.findOne({
        store: product.store,
        slug,
        _id: { $ne: product._id }
      });

      if (existingProduct) {
        return res.status(409).json({
          success: false,
          message: "Product name already exists in your store"
        });
      }

      product.name = name;
      product.slug = slug;
    }

    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (compareAtPrice !== undefined) {
      product.compareAtPrice =
        compareAtPrice === null ? null : Number(compareAtPrice);
    }
    if (category !== undefined) product.category = category;
    if (brand !== undefined) product.brand = brand;
    if (images !== undefined) product.images = images;
    if (stock !== undefined) product.stock = Number(stock);
    if (specifications !== undefined) product.specifications = specifications;
    if (status !== undefined) product.status = status;
    if (isFeatured !== undefined) {
        product.isFeatured = isFeatured === true;
    }
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Product slug already exists in your store"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update product"
    });
  }
};


const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findOneAndDelete({
      _id: productId,
      seller: req.user._id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete product"
    });
  }
};

const getAllProducts = async (req, res) =>{ 
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      minPrice,
      maxPrice,
      sort = "newest"
    } = req.query;

    const filter = {
      status: "active"
    };

    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID"
        });
      }

      filter.category = category;
    }

    if (search) {
      filter.name = {
        $regex: search,
        $options: "i"
      };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        filter.price.$lte = Number(maxPrice);
      }

      if (
        Object.values(filter.price).some(
          value => !Number.isFinite(value) || value < 0
        ) ||
        (minPrice !== undefined &&
          maxPrice !== undefined &&
          Number(minPrice) > Number(maxPrice))
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid price range"
        });
      }
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLowToHigh: { price: 1 },
      priceHighToLow: { price: -1 }
    };

    if (!sortOptions[sort]) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option"
      });
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 12));

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .populate("store", "name slug logo")
      .sort(sortOptions[sort])
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber);

    const total = await Product.countDocuments(filter);

    return res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      products
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
};


const getSinglePublicProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findOne({
      _id: productId,
      status: "active"
    })
      .populate({
        path: "category",
        match: { isActive: true },
        select: "name slug"
      })
      .populate({
        path: "store",
        match: { status: "active" },
        select: "name slug logo description seller",
        populate: {
          path: "seller",
          match: { isActive: true },
          select: "name"
        }
      });

    if (
      !product ||
      !product.category ||
      !product.store ||
      !product.store.seller
    ) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    return res.status(200).json({
      success: true,
      product
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product"
    });
  }
};


const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const category = await Category.findById(categoryId);

    if (!category || !category.isActive) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    const products = await Product.find({
      category: categoryId,
      status: "active"
    }).populate("category", "name slug")
      .populate("store", "name slug logo");

    return res.status(200).json({
      success: true,
      total: products.length,
      products
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch category products"
    });
  }
};


const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({
      status: "active",
      isFeatured: true
    })
      .populate("category", "name slug")
      .populate("store", "name slug logo")
      .limit(8);

    return res.status(200).json({
      success: true,
      total: products.length,
      products
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch featured products"
    });
  }
};


const getRelatedProducts = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    const products = await Product.find({
      category: product.category,
      status: "active",
      _id: { $ne: productId }
    })
      .populate("category", "name slug")
      .populate("store", "name slug logo")
      .limit(4);

    return res.status(200).json({
      success: true,
      total: products.length,
      products
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch related products"
    });
  }
};


module.exports = {
  createProduct,
  getMyProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
  getSinglePublicProduct,
  getProductsByCategory,
  getFeaturedProducts,
  getRelatedProducts
};