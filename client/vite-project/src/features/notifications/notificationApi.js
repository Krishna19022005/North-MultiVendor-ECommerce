
import api from "../../services/api";
import endpoints from "../../services/endpoints";

export const getMyNotifications = async () => {
  const response = await api.get(endpoints.notifications);
  return response.data;
};

export const getUnreadNotificationCount = async () => {
  const response = await api.get(
    `${endpoints.notifications}/unread-count`
  );
  return response.data;
};

export const markNotificationAsRead = async (notificationId) => {
  const response = await api.patch(
    `${endpoints.notifications}/${notificationId}/read`
  );
  return response.data;
};

export const markAllNotificationsAsRead = async () => {
  const response = await api.patch(
    `${endpoints.notifications}/read-all`
  );
  return response.data;
};

export const deleteNotification = async (notificationId) => {
  const response = await api.delete(
    `${endpoints.notifications}/${notificationId}`
  );
  return response.data;
};

export const clearAllNotifications = async () => {
  const response = await api.delete(
    `${endpoints.notifications}/clear-all`
  );
  return response.data;
};
