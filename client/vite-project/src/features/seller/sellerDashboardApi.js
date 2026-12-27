
import api from "../../services/api";
import endpoints from "../../services/endpoints";

export const getSellerDashboardOverview = async () => {
  const response = await api.get(
    `${endpoints.sellerDashboard}/overview`
  );
  return response.data;
};

export const getSellerSalesChart = async () => {
  const response = await api.get(
    `${endpoints.sellerDashboard}/sales`
  );
  return response.data;
};

export const getSellerRecentOrders = async () => {
  const response = await api.get(
    `${endpoints.sellerDashboard}/recent-orders`
  );
  return response.data;
};

export const getSellerTopProducts = async () => {
  const response = await api.get(
    `${endpoints.sellerDashboard}/top-products`
  );
  return response.data;
};

export const getSellerLowStockProducts = async () => {
  const response = await api.get(
    `${endpoints.sellerDashboard}/low-stock`
  );
  return response.data;
};

export const getSellerOrderStats = async () => {
  const response = await api.get(
    `${endpoints.sellerDashboard}/order-stats`
  );
  return response.data;
};
