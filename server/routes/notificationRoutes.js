
const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
  sendAnnouncement
} = require("../controllers/notificationController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.use(protect);

// User Routes
router.get("/", getMyNotifications);

router.get("/unread-count", getUnreadNotificationCount);

router.patch("/read-all", markAllNotificationsAsRead);

router.delete("/clear-all", clearAllNotifications);

router.patch("/:notificationId/read", markNotificationAsRead);

router.delete("/:notificationId", deleteNotification);

// Admin Route
router.post(
  "/admin/broadcast",
  authorizeRoles("superadmin"),
  sendAnnouncement
);

module.exports = router;
