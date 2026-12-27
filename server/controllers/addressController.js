const Address = require("../models/Address");

const addAddress = async (req, res) => {
  try {
    const {
      fullName,
      phone,
      addressLine1,
      addressLine2,
      landmark,
      city,
      state,
      postalCode,
      country,
      addressType,
      isDefault
    } = req.body;

    if (
      !fullName ||
      !phone ||
      !addressLine1 ||
      !city ||
      !state ||
      !postalCode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    const addressCount = await Address.countDocuments({
      user: req.user._id
    });

    const makeDefault = isDefault === true || addressCount === 0;

    if (makeDefault) {
      await Address.updateMany(
        { user: req.user._id },
        { isDefault: false }
      );
    }

    const address = await Address.create({
      user: req.user._id,
      fullName,
      phone,
      addressLine1,
      addressLine2,
      landmark,
      city,
      state,
      postalCode,
      country,
      addressType,
      isDefault: makeDefault
    });

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      address
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add address"
    });
  }
};


const getMyAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({
      user: req.user._id
    }).sort({ isDefault: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: addresses.length,
      addresses
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch addresses"
    });
  }
};


const getSingleAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.addressId,
      user: req.user._id
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found"
      });
    }

    return res.status(200).json({
      success: true,
      address
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch address"
    });
  }
};


const updateAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.addressId,
      user: req.user._id
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found"
      });
    }

    const fields = [
      "fullName",
      "phone",
      "addressLine1",
      "addressLine2",
      "landmark",
      "city",
      "state",
      "postalCode",
      "country",
      "addressType"
    ];

    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        address[field] = req.body[field];
      }
    });

    if (req.body.isDefault === true) {
      await Address.updateMany(
        { user: req.user._id },
        { isDefault: false }
      );

      address.isDefault = true;
    }

    await address.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      address
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update address"
    });
  }
};


const deleteAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.addressId,
      user: req.user._id
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found"
      });
    }

    const wasDefault = address.isDefault;

    await address.deleteOne();

    if (wasDefault) {
      const nextAddress = await Address.findOne({
        user: req.user._id
      });

      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete address"
    });
  }
};


const setDefaultAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.addressId,
      user: req.user._id
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found"
      });
    }

    await Address.updateMany(
      { user: req.user._id },
      { isDefault: false }
    );

    address.isDefault = true;
    await address.save();

    return res.status(200).json({
      success: true,
      message: "Default address updated successfully",
      address
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to set default address"
    });
  }
};


module.exports = {
  addAddress,
  getMyAddresses,
  getSingleAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
};
