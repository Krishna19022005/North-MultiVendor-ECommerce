
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Product = require("../models/Product");

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const createSlug = (name) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const validateParentCategory = async (parentCategory, currentId = null) => {
  if (!parentCategory) return true;

  if (!isValidObjectId(parentCategory)) return false;

  let current = await Category.findById(parentCategory)
    .select("parentCategory");

  if (!current) return false;

  const visited = new Set();

  while (current) {
    const id = current._id.toString();

    if (id === currentId) return false;
    if (visited.has(id)) return false;

    visited.add(id);

    if (!current.parentCategory) break;

    current = await Category.findById(current.parentCategory)
      .select("parentCategory");
  }

  return true;
};

// PUBLIC: Get active categories
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .populate("parentCategory", "name slug")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      total: categories.length,
      categories,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

// ADMIN: Get all categories with filters and pagination
const getAdminCategories = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      parentCategory = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const perPage = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

    const filter = {};

    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = { $regex: escaped, $options: "i" };
    }

    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;

    if (status && !["active", "inactive", "all"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category status",
      });
    }

    if (parentCategory === "root") {
      filter.parentCategory = null;
    } else if (parentCategory) {
      if (!isValidObjectId(parentCategory)) {
        return res.status(400).json({
          success: false,
          message: "Invalid parent category ID",
        });
      }
      filter.parentCategory = parentCategory;
    }

    const [categories, total] = await Promise.all([
      Category.find(filter)
        .populate("parentCategory", "name slug")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage)
        .lean(),
      Category.countDocuments(filter),
    ]);

    const ids = categories.map((category) => category._id);

    const counts = await Product.aggregate([
      { $match: { category: { $in: ids } } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    const countMap = new Map(
      counts.map((item) => [item._id.toString(), item.count])
    );

    const result = categories.map((category) => ({
      ...category,
      productCount: countMap.get(category._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      limit: perPage,
      pages: Math.ceil(total / perPage),
      categories: result,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin categories",
    });
  }
};

// ADMIN: Get category details
const getAdminCategoryDetails = async (req, res) => {
  try {
    const { categoryId } = req.params;

    if (!isValidObjectId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(categoryId)
      .populate("parentCategory", "name slug")
      .lean();

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const [productCount, childCount] = await Promise.all([
      Product.countDocuments({ category: categoryId }),
      Category.countDocuments({ parentCategory: categoryId }),
    ]);

    return res.status(200).json({
      success: true,
      category: {
        ...category,
        productCount,
        childCount,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch category details",
    });
  }
};

// ADMIN: Category statistics
const getAdminCategoryStats = async (req, res) => {
  try {
    const [total, active, inactive, parentCategories, childCategories, used] =
      await Promise.all([
        Category.countDocuments(),
        Category.countDocuments({ isActive: true }),
        Category.countDocuments({ isActive: false }),
        Category.countDocuments({ parentCategory: null }),
        Category.countDocuments({ parentCategory: { $ne: null } }),
        Product.distinct("category"),
      ]);

    return res.status(200).json({
      success: true,
      stats: {
        total,
        active,
        inactive,
        parentCategories,
        childCategories,
        categoriesWithProducts: used.length,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch category statistics",
    });
  }
};

// ADMIN: Create category
const createCategory = async (req, res) => {
  try {
    const {
      name,
      description = "",
      image = "",
      parentCategory = null,
      isActive = true,
    } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean",
      });
    }

    const slug = createSlug(name);

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Invalid category name",
      });
    }

    const validParent = await validateParentCategory(parentCategory);

    if (!validParent) {
      return res.status(400).json({
        success: false,
        message: "Invalid parent category or circular hierarchy",
      });
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      description,
      image,
      parentCategory: parentCategory || null,
      isActive,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to create category",
    });
  }
};

// ADMIN: Update category
const updateCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    if (!isValidObjectId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const {
      name,
      description,
      image,
      parentCategory,
      isActive,
    } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty",
        });
      }

      const slug = createSlug(name);

      if (!slug) {
        return res.status(400).json({
          success: false,
          message: "Invalid category name",
        });
      }

      category.name = name.trim();
      category.slug = slug;
    }

    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;

    if (parentCategory !== undefined) {
      const validParent = await validateParentCategory(
        parentCategory,
        categoryId
      );

      if (!validParent) {
        return res.status(400).json({
          success: false,
          message: "Invalid parent category or circular hierarchy",
        });
      }

      category.parentCategory = parentCategory || null;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean",
        });
      }

      category.isActive = isActive;
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category name already exists",
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to update category",
    });
  }
};

// ADMIN: Safe category deletion
const deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    if (!isValidObjectId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const [productCount, childCount] = await Promise.all([
      Product.countDocuments({ category: categoryId }),
      Category.countDocuments({ parentCategory: categoryId }),
    ]);

    if (productCount > 0 || childCount > 0) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete category while products or child categories are assigned",
        references: { productCount, childCount },
      });
    }

    await Category.findByIdAndDelete(categoryId);

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete category",
    });
  }
};

module.exports = {
  getAllCategories,
  getAdminCategories,
  getAdminCategoryDetails,
  getAdminCategoryStats,
  createCategory,
  updateCategory,
  deleteCategory,
};
