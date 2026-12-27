
import api from "../../services/api";

const BASE_URL = "/inventory/admin";

export const getAdminInventory = async (params = {}) => {
  const { data } = await api.get(`${BASE_URL}/all`, { params });
  return data;
};

export const getAdminInventoryStats = async (threshold = 5) => {
  const { data } = await api.get(`${BASE_URL}/stats`, {
    params: { threshold }
  });
  return data;
};

export const getAdminLowStockInventory = async (params = {}) => {
  const { data } = await api.get(`${BASE_URL}/low-stock`, { params });
  return data;
};

export const getAdminInventoryDetails = async (productId) => {
  const { data } = await api.get(`${BASE_URL}/${productId}`);
  return data;
};

export const adjustAdminProductStock = async (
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
