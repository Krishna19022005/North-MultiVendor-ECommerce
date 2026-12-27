
const Product = require("../models/Product");
const Category = require("../models/Category");

// Escape special characters in search input
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// 1. Search and Filter Products
const searchProducts = async (req, res) => {
  try {
    const {
      q,
      category,
      brand,
      minPrice,
      maxPrice,
      sort = "newest",
      page = 1,
      limit = 12
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 12));

    const filter = {
      status: "active"
    };

    if (q && q.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(q.trim()),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { brand: searchRegex }
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (brand) {
      filter.brand = new RegExp(
        `^${escapeRegex(brand.trim())}$`,
        "i"
      );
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
        (minPrice !== undefined && (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) ||
        (maxPrice !== undefined && (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0))
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid price range"
        });
      }

      if (
        minPrice !== undefined &&
        maxPrice !== undefined &&
        Number(minPrice) > Number(maxPrice)
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum price cannot exceed maximum price"
        });
      }
    }

    let sortOption = { createdAt: -1 };

    if (sort === "price-low") {
      sortOption = { price: 1 };
    } else if (sort === "price-high") {
      sortOption = { price: -1 };
    } else if (sort === "newest") {
      sortOption = { createdAt: -1 };
    } else if (sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option"
      });
    }

    const totalProducts = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .populate({
        path: "store",
        match: { status: "active" },
        select: "name slug logo"
      })
      .sort(sortOption)
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    const availableProducts = products.filter(
      product => product.store
    );

    res.status(200).json({
      success: true,
      totalProducts,
      currentPage,
      totalPages: Math.ceil(totalProducts / pageLimit),
      products: availableProducts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Get Available Filter Options
const getSearchFilters = async (req, res) => {
  try {
    const brands = await Product.distinct("brand", {
      status: "active",
      brand: { $nin: ["", null] }
    });

    const categories = await Category.find({
      isActive: true
    }).select("name slug");

    const priceResult = await Product.aggregate([
      {
        $match: {
          status: "active"
        }
      },
      {
        $group: {
          _id: null,
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      filters: {
        brands,
        categories,
        priceRange: priceResult.length
          ? {
              minPrice: priceResult[0].minPrice,
              maxPrice: priceResult[0].maxPrice
            }
          : {
              minPrice: 0,
              maxPrice: 0
            }
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Search Suggestions
const getSearchSuggestions = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: "Search keyword is required"
      });
    }

    const searchRegex = new RegExp(
      escapeRegex(q.trim()),
      "i"
    );

    const products = await Product.find({
      status: "active",
      name: searchRegex
    })
      .select("name slug images price")
      .limit(8);

    res.status(200).json({
      success: true,
      suggestions: products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  searchProducts,
  getSearchFilters,
  getSearchSuggestions
};
