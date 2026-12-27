
const SellerApplication = require("../models/SellerApplication");

const submitSellerApplication = async (req, res) => {
  try {
    const {
      storeName,
      storeDescription,
      contactEmail,
      phone,
      businessType
    } = req.body;

    if (
      !storeName ||
      !storeDescription ||
      !contactEmail ||
      !phone ||
      !businessType
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    if (!["individual", "business"].includes(businessType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business type"
      });
    }

    if (req.user.roles.includes("seller")) {
      return res.status(400).json({
        success: false,
        message: "You are already a seller"
      });
    }

    const existingApplication = await SellerApplication.findOne({
      user: req.user._id
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted an application",
        status: existingApplication.status
      });
    }

    const application = await SellerApplication.create({
      user: req.user._id,
      storeName,
      storeDescription,
      contactEmail,
      phone,
      businessType
    });

    return res.status(201).json({
      success: true,
      message: "Seller application submitted successfully",
      application
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to submit seller application"
    });
  }
};


const getSellerApplicationStatus = async (req, res) => {
  try {
    const application = await SellerApplication.findOne({
      user: req.user._id
    }).select("-__v");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "No seller application found"
      });
    }

    return res.status(200).json({
      success: true,
      application
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch application status"
    });
  }
};


module.exports = { submitSellerApplication, getSellerApplicationStatus };
