
import api from "../../services/api";
import endpoints from "../../services/endpoints";

const BASE_URL = endpoints.orders;

// Fetch seller orders
export const getSellerOrders = async () => {
  const { data } = await api.get(`${BASE_URL}/seller`);
  return data;
};

// Fetch individual seller order details
export const getSellerOrderDetails = async (orderId) => {
  const { data } = await api.get(
    `${BASE_URL}/seller/${orderId}`
  );

  return data;
};

// Update seller order status
export const updateSellerOrderStatus = async (
  orderId,
  payload
) => {
  const { data } = await api.patch(
    `${BASE_URL}/seller/${orderId}/status`,
    payload
  );

  return data;
};
