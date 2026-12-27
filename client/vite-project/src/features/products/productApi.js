
import api from "../../services/api";
import endpoints from "../../services/endpoints";

// Get all products
export const getProducts = async (params = {}) => {
  const response = await api.get(endpoints.publicProducts, {
    params,
  });

  return response.data;
};

// Get single product
export const getProductById = async (productId) => {
  const response = await api.get(
    `${endpoints.publicProducts}/${productId}`
  );

  return response.data;
};

// Get featured products
export const getFeaturedProducts = async () => {
  const response = await api.get(
    `${endpoints.publicProducts}/featured`
  );

  return response.data;
};

// Get products by category
export const getProductsByCategory = async (categoryId) => {
  const response = await api.get(
    `${endpoints.publicProducts}/category/${categoryId}`
  );

  return response.data;
};

// Get related products
export const getRelatedProducts = async (productId) => {
  const response = await api.get(
    `${endpoints.publicProducts}/${productId}/related`
  );

  return response.data;
};



