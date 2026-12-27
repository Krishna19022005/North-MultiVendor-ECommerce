
import api from "../../services/api";

const BASE_URL = "/orders/admin";

export const getAdminOrders = async (params = {}) => {
  const { data } = await api.get(`${BASE_URL}/all`, { params });
  return data;
};

export const getAdminOrderStats = async () => {
  const { data } = await api.get(`${BASE_URL}/stats`);
  return data;
};

export const getAdminOrderDetails = async (orderId) => {
  const { data } = await api.get(`${BASE_URL}/${orderId}`);
  return data;
};

export const updateAdminOrderStatus = async (orderId, status) => {
  const { data } = await api.patch(
    `${BASE_URL}/${orderId}/status`,
    { status }
  );

  return data;
};

export default {
  getAdminOrders,
  getAdminOrderStats,
  getAdminOrderDetails,
  updateAdminOrderStatus
};
