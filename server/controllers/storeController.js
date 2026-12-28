const Store = require("../models/Store");
const Product = require("../models/Product");


const getMyStore = async (req, res) => {
  try {
    const userId = req.user._id;

    console.log("AUTHENTICATED USER:", userId.toString());

    const store = await Store.findOne({
      seller: userId
    });

    console.log("MATCHED STORE:", store);

    if (!store) {
      const allStores = await Store.find().select("seller name");

      return res.status(404).json({
        success: false,
        message: "Store not found",
        debug: {
          authenticatedUserId: userId.toString(),
          availableStores: allStores.map((item) => ({
            name: item.name,
            sellerId: item.seller.toString()
          }))
        }
      });
    }

    return res.status(200).json({
      success: true,
      store
    });
  } catch (error) {
    console.error("GET MY STORE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch store details"
    });
  }
};


const getPublicStores = async (req, res) => {
  try {
    const { q } = req.query;

    const filter = {
      status: "active"
    };

    if (q?.trim()) {
      const search = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    const stores = await Store.find(filter)
      .select("name slug description logo banner status createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: stores.length,
      stores
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch stores"
    });
  }
};

const updateMyStore = async (req, res) => {
  try {
    const {
      name,
      description,
      contactEmail,
      phone,
      logo,
      banner
    } = req.body;

    const store = await Store.findOne({
      seller: req.user._id
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found"
      });
    }

    if (name !== undefined) store.name = name;
    if (description !== undefined) store.description = description;
    if (contactEmail !== undefined) store.contactEmail = contactEmail;
    if (phone !== undefined) store.phone = phone;
    if (logo !== undefined) store.logo = logo;
    if (banner !== undefined) store.banner = banner;

    await store.save();

    return res.status(200).json({
      success: true,
      message: "Store updated successfully",
      store
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update store"
    });
  }
};

const getPublicStoreBySlug = async (req, res) => {
  try {
    const store = await Store.findOne({
      slug: req.params.slug,
      status: "active"
    }).select(
      "name slug description logo banner contactEmail phone createdAt"
    );

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found"
      });
    }

    return res.status(200).json({
      success: true,
      store
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch store details"
    });
  }
};

const getPublicStoreProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      sort = "newest"
    } = req.query;

    const store = await Store.findOne({
      slug: req.params.slug,
      status: "active"
    }).select("_id");

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found"
      });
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

    const filter = {
      store: store._id,
      status: "active"
    };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .populate("store", "name slug logo")
        .sort(sortOptions[sort])
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber),

      Product.countDocuments(filter)
    ]);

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
      message: "Failed to fetch store products"
    });
  }
};

module.exports = {
  getMyStore,
  updateMyStore,
  getPublicStores,
  getPublicStoreBySlug,
  getPublicStoreProducts
};
