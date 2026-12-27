
const mongoose = require("mongoose");
const SellerApplication = require("../models/SellerApplication");
const User = require("../models/User");
const Store = require("../models/Store");

const getAllSellerApplications = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};

    if (status) {
      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application status"
        });
      }

      filter.status = status;
    }

    const applications = await SellerApplication.find(filter)
      .populate("user", "name email")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    console.error("Get seller applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch seller applications"
    });
  }
};

const reviewSellerApplication = async (req, res) => {
  const { status, rejectionReason } = req.body;
  const { applicationId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid application ID"
    });
  }

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be approved or rejected"
    });
  }

  if (
    status === "rejected" &&
    (typeof rejectionReason !== "string" || !rejectionReason.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Rejection reason is required"
    });
  }

  let session;

  try {
    session = await mongoose.startSession();

    let reviewedApplication;

    await session.withTransaction(async () => {
      const application = await SellerApplication.findOne({
        _id: applicationId,
        status: "pending"
      }).session(session);

      if (!application) {
        throw new Error("APPLICATION_NOT_PENDING");
      }

      if (status === "approved") {
        const user = await User.findByIdAndUpdate(
          application.user,
          {
            $addToSet: { roles: "seller" }
          },
          {
            new: true,
            session
          }
        );

        if (!user) {
          throw new Error("USER_NOT_FOUND");
        }

        const slugBase = application.storeName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

        const storeSlug = `${slugBase}-${application.user
          .toString()
          .slice(-6)}`;

        await Store.create(
          [
            {
              seller: application.user,
              name: application.storeName,
              slug: storeSlug,
              description: application.storeDescription,
              contactEmail: application.contactEmail,
              phone: application.phone
            }
          ],
          { session }
        );
      }

      application.status = status;

      application.rejectionReason =
        status === "rejected" ? rejectionReason.trim() : "";

      application.reviewedBy = req.user._id;
      application.reviewedAt = new Date();

      reviewedApplication = await application.save({ session });
    });

    return res.status(200).json({
      success: true,
      message: `Seller application ${status} successfully`,
      application: reviewedApplication
    });

  } catch (error) {
    console.error("Review seller application error:", error);

    if (error.message === "APPLICATION_NOT_PENDING") {
      return res.status(409).json({
        success: false,
        message: "Application not found or already reviewed"
      });
    }

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Applicant user not found"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to review seller application"
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  getAllSellerApplications,
  reviewSellerApplication
};
