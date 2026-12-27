
const cloudinary = require("../config/cloudinary");
const Product = require("../models/Product");
const Store = require("../models/Store");

// Upload Buffer to Cloudinary
const uploadToCloudinary = (file, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image"
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
};


// 1. Upload Product Images
const uploadProductImages = async (req, res) => {
  const uploadedImages = [];

  try {
    const { productId } = req.params;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select product images"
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

    for (const file of req.files) {
      const result = await uploadToCloudinary(
        file,
        "north/products"
      );

      uploadedImages.push({
        url: result.secure_url,
        publicId: result.public_id,
        alt: product.name
      });
    }

    product.images.push(...uploadedImages);

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product images uploaded successfully",
      images: uploadedImages
    });

  } catch (error) {
    // Remove uploaded Cloudinary images if database update fails
    await Promise.all(
      uploadedImages.map(image =>
        cloudinary.uploader.destroy(image.publicId)
      )
    );

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Delete Product Image
const deleteProductImage = async (req, res) => {
  try {
    const { productId } = req.params;
    const { publicId } = req.body;

    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: "Image public ID is required"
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

    const image = product.images.find(
      item => item.publicId === publicId
    );

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found"
      });
    }

    await cloudinary.uploader.destroy(publicId);

    product.images = product.images.filter(
      item => item.publicId !== publicId
    );

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product image deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Upload Store Logo or Banner
const uploadStoreImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image"
      });
    }

    const { type } = req.body;

    if (!["logo", "banner"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be logo or banner"
      });
    }

    const store = await Store.findOne({
      seller: req.user._id
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found"
      });
    }

    const result = await uploadToCloudinary(
      req.file,
      "north/stores"
    );

    const oldPublicId = type === "logo"
      ? store.logoPublicId
      : store.bannerPublicId;

    if (type === "logo") {
      store.logo = result.secure_url;
      store.logoPublicId = result.public_id;
    } else {
      store.banner = result.secure_url;
      store.bannerPublicId = result.public_id;
    }

    try {
      await store.save();
    } catch (error) {
      await cloudinary.uploader.destroy(result.public_id);
      throw error;
    }

    if (oldPublicId) {
      await cloudinary.uploader.destroy(oldPublicId);
    }

    res.status(200).json({
      success: true,
      message: `Store ${type} uploaded successfully`,
      image: {
        url: result.secure_url,
        publicId: result.public_id
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  uploadProductImages,
  deleteProductImage,
  uploadStoreImage
};
