
import api from "../../services/api";
import endpoints from "../../services/endpoints";

// Get all customer orders
export const getMyOrders = async () => {
  const response = await api.get(
    `${endpoints.orders}/my-orders`
  );

  return response.data;
};

// Get single order details
export const getOrderById = async (orderId) => {
  const response = await api.get(
    `${endpoints.orders}/${orderId}`
  );

  return response.data;
};

// Checkout
export const checkout = async (checkoutData) => {
  const response = await api.post(
    `${endpoints.orders}/checkout`,
    checkoutData
  );

  return response.data;
};

// Cancel order
export const cancelOrder = async (orderId) => {
  const response = await api.patch(
    `${endpoints.orders}/${orderId}/cancel`
  );

  return response.data;
};
