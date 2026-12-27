
import api from "../../services/api";
import endpoints from "../../services/endpoints";

const BASE_URL = endpoints.products;

export const getMyProducts = async (params = {}) => {
  const { data } = await api.get(`${BASE_URL}/my-products`, {
    params,
  });
  return data;
};

export const getSellerProduct = async (productId) => {
  const { data } = await api.get(`${BASE_URL}/${productId}`);
  return data;
};

export const createSellerProduct = async (productData) => {
  const { data } = await api.post(`${BASE_URL}/`, productData);
  return data;
};

export const updateSellerProduct = async (productId, productData) => {
  const { data } = await api.patch(
    `${BASE_URL}/${productId}`,
    productData
  );
  return data;
};

export const deleteSellerProduct = async (productId) => {
  const { data } = await api.delete(`${BASE_URL}/${productId}`);
  return data;
};
