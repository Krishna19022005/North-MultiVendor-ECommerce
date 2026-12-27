
import api from "../../services/api";
import endpoints from "../../services/endpoints";

const BASE_URL = endpoints.adminDashboard;

export const getAdminOverview = async () => {
  const { data } = await api.get(`${BASE_URL}/overview`);
  return data;
};

export const getAdminSalesChart = async () => {
  const { data } = await api.get(`${BASE_URL}/sales`);
  return data;
};

export const getAdminRecentOrders = async () => {
  const { data } = await api.get(`${BASE_URL}/recent-orders`);
  return data;
};

export const getAdminTopProducts = async () => {
  const { data } = await api.get(`${BASE_URL}/top-products`);
  return data;
};

export const getAdminRecentUsers = async () => {
  const { data } = await api.get(`${BASE_URL}/recent-users`);
  return data;
};

export const getAdminSellerStats = async () => {
  const { data } = await api.get(`${BASE_URL}/seller-stats`);
  return data;
};
