
const Notification = require("../models/Notification");

const createNotification = async ({
  recipient,
  title,
  message,
  type = "general",
  relatedOrder = null
}) => {
  try {
    return await Notification.create({
      recipient,
      title,
      message,
      type,
      relatedOrder
    });
  } catch (error) {
    console.error("Notification Error:", error.message);
    return null;
  }
};

module.exports = createNotification;
