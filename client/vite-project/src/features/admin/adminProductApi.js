
import api from "../../services/api";

const BASE_URL = "/admin/products";

export const getAdminProducts = async (params = {}) => {
  const { data } = await api.get(BASE_URL, { params });
  return data;
};

export const getAdminProductStats = async () => {
  const { data } = await api.get(`${BASE_URL}/stats`);
  return data;
};

export const getAdminProductDetails = async (productId) => {
  const { data } = await api.get(`${BASE_URL}/${productId}`);
  return data;
};

export const updateAdminProductStatus = async (productId, status) => {
  const { data } = await api.patch(
    `${BASE_URL}/${productId}/status`,
    { status }
  );
  return data;
};

export const deleteAdminProduct = async (productId) => {
  const { data } = await api.delete(`${BASE_URL}/${productId}`);
  return data;
};
