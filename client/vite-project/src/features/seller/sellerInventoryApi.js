
import api from "../../services/api";
import endpoints from "../../services/endpoints";

const BASE_URL = endpoints.inventory;

// Get all inventory belonging to the logged-in seller
export const getMyInventory = async () => {
  const { data } = await api.get(`${BASE_URL}/my`);
  return data;
};

// Get low-stock products
export const getMyLowStockProducts = async (threshold = 5) => {
  const { data } = await api.get(`${BASE_URL}/low-stock`, {
    params: { threshold },
  });

  return data;
};

// Set an exact stock quantity
export const updateProductStock = async (productId, stock) => {
  const { data } = await api.patch(`${BASE_URL}/${productId}`, {
    stock,
  });

  return data;
};

// Increase or decrease stock
export const adjustProductStock = async (
  productId,
  action,
  quantity
) => {
  const { data } = await api.patch(
    `${BASE_URL}/${productId}/adjust`,
    { action, quantity }
  );

  return data;
};
