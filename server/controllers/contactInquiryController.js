
const ContactInquiry = require("../models/ContactInquiry");

// 1. SUBMIT INQUIRY
const submitInquiry = async (req, res) => {
  try {
    const {
      name,
      email,
      subject,
      category,
      orderNumber,
      message
    } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email, subject and message are required"
      });
    }

    const validCategories = [
      "general",
      "order",
      "payment",
      "shipping",
      "return",
      "refund",
      "product",
      "other"
    ];

    const inquiryCategory = category || "general";

    if (!validCategories.includes(inquiryCategory)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry category"
      });
    }

    const inquiry = await ContactInquiry.create({
      user: req.user?._id || null,
      name,
      email: email.toLowerCase().trim(),
      subject,
      category: inquiryCategory,
      orderNumber: orderNumber || "",
      message
    });

    return res.status(201).json({
      success: true,
      message: "Your inquiry has been submitted successfully",
      inquiry
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to submit inquiry"
    });
  }
};


// 2. GET MY INQUIRIES
const getMyInquiries = async (req, res) => {
  try {
    const inquiries = await ContactInquiry.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: inquiries.length,
      inquiries
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your inquiries"
    });
  }
};


// 3. GET ALL INQUIRIES - ADMIN
const getAllInquiries = async (req, res) => {
  try {
    const {
      status,
      category,
      search,
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
        { orderNumber: { $regex: search, $options: "i" } }
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(50, Math.max(1, Number(limit) || 10));

    const inquiries = await ContactInquiry.find(filter)
      .populate("user", "name email")
      .populate("repliedBy", "name")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    const total = await ContactInquiry.countDocuments(filter);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / perPage),
      inquiries
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch inquiries"
    });
  }
};


// 4. GET SINGLE INQUIRY - ADMIN
const getInquiryDetails = async (req, res) => {
  try {
    const inquiry = await ContactInquiry.findById(
      req.params.inquiryId
    )
      .populate("user", "name email")
      .populate("repliedBy", "name");

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found"
      });
    }

    return res.status(200).json({
      success: true,
      inquiry
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch inquiry details"
    });
  }
};


// 5. REPLY TO INQUIRY - ADMIN
const replyToInquiry = async (req, res) => {
  try {
    const { adminReply } = req.body;

    if (!adminReply || !adminReply.trim()) {
      return res.status(400).json({
        success: false,
        message: "Reply message is required"
      });
    }

    const inquiry = await ContactInquiry.findById(
      req.params.inquiryId
    );

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found"
      });
    }

    if (inquiry.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "Cannot reply to a closed inquiry"
      });
    }

    inquiry.adminReply = adminReply.trim();
    inquiry.repliedBy = req.user._id;
    inquiry.repliedAt = new Date();

    if (inquiry.status === "pending") {
      inquiry.status = "in-progress";
    }

    await inquiry.save();

    return res.status(200).json({
      success: true,
      message: "Reply saved successfully",
      inquiry
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reply to inquiry"
    });
  }
};


// 6. UPDATE INQUIRY STATUS - ADMIN
const updateInquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "in-progress",
      "resolved",
      "closed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry status"
      });
    }

    const inquiry = await ContactInquiry.findById(
      req.params.inquiryId
    );

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found"
      });
    }

    inquiry.status = status;

    await inquiry.save();

    return res.status(200).json({
      success: true,
      message: "Inquiry status updated successfully",
      inquiry
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update inquiry status"
    });
  }
};


// 7. DELETE INQUIRY - ADMIN
const deleteInquiry = async (req, res) => {
  try {
    const inquiry = await ContactInquiry.findById(
      req.params.inquiryId
    );

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found"
      });
    }

    await inquiry.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Inquiry deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete inquiry"
    });
  }
};

module.exports = {
  submitInquiry,
  getMyInquiries,
  getAllInquiries,
  getInquiryDetails,
  replyToInquiry,
  updateInquiryStatus,
  deleteInquiry
};
