
const Notification = require("../models/Notification");
const User = require("../models/User");
const createNotification = require("../utils/createNotifications");

// 1. Get My Notifications
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id
    })
      .populate("relatedOrder", "orderNumber orderStatus")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalNotifications: notifications.length,
      notifications
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Get Unread Notification Count
const getUnreadNotificationCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    res.status(200).json({
      success: true,
      unreadCount: count
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Mark Notification as Read
const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.notificationId,
        recipient: req.user._id
      },
      {
        isRead: true
      },
      {
        new: true
      }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 4. Mark All Notifications as Read
const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false
      },
      {
        isRead: true
      }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 5. Delete One Notification
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.notificationId,
      recipient: req.user._id
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 6. Delete All My Notifications
const clearAllNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({
      recipient: req.user._id
    });

    res.status(200).json({
      success: true,
      message: "All notifications deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 7. Admin - Send Announcement
const sendAnnouncement = async (req, res) => {
  try {
    const { title, message, audience } = req.body;

    if (!title || !message || !audience) {
      return res.status(400).json({
        success: false,
        message: "Title, message and audience are required"
      });
    }

    const allowedAudiences = ["all", "customers", "sellers"];

    if (!allowedAudiences.includes(audience)) {
      return res.status(400).json({
        success: false,
        message: "Invalid announcement audience"
      });
    }

    let filter = {
      isActive: true
    };

    if (audience === "customers") {
      filter = {
        ...filter,
        roles: "customer",
        $nor: [
          { roles: "seller" },
          { roles: "superadmin" }
        ]
      };
    }

    if (audience === "sellers") {
      filter = {
        ...filter,
        roles: "seller"
      };
    }

    const users = await User.find(filter).select("_id");

    if (!users.length) {
      return res.status(400).json({
        success: false,
        message: "No active users found for this audience"
      });
    }

    const notifications = users.map(user => ({
      recipient: user._id,
      title,
      message,
      type: "announcement"
    }));

    await Notification.insertMany(notifications);

    res.status(201).json({
      success: true,
      message: "Announcement sent successfully",
      totalRecipients: notifications.length
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
  sendAnnouncement
};
